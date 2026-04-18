import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, User, Sparkles, Loader2, FileText, Bot } from 'lucide-react';

const TypewriterText = ({ text }) => {
  const [displayedText, setDisplayedText] = useState('');
  
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setDisplayedText((prev) => prev + text.charAt(index));
      index++;
      if (index >= text.length) {
        clearInterval(interval);
      }
    }, 12); // Typewriter speed (milliseconds per char)
    return () => clearInterval(interval);
  }, [text]);

  return <span>{displayedText}</span>;
};

export default function QAPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  // Auto-scroll to the bottom when new messages or loading states are added
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userQuery = input.trim();
    setInput('');
    // Push the user's input directly into the chat
    setMessages(prev => [...prev, { role: 'user', content: userQuery }]);
    setLoading(true);

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/query/', { question: userQuery });
      
      // Push the AI's response including the citations
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: response.data.answer,
        sources: response.data.sources || []
      }]);
    } catch (err) {
      // Graceful error fallback
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'System Error: Failed to reach the RAG Inference engine. Check backend connection.',
        sources: []
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="flex flex-col h-[calc(100vh-12rem)] max-w-5xl mx-auto w-full bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden animate-in fade-in zoom-in-95 duration-500">
        
        {/* Chat History Viewport */}
        <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 bg-slate-50/50" ref={scrollRef}>
          {messages.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-5">
                 <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center border border-indigo-100 shadow-inner">
                    <Bot className="w-10 h-10 text-indigo-400" />
                 </div>
                 <p className="text-xl font-bold tracking-tight text-slate-500">Start a deep query session to explore integrated documents.</p>
             </div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                
                {/* Assistant Avatar */}
                {msg.role === 'assistant' && (
                   <div className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center border border-indigo-200 shadow-sm mt-1">
                      <Sparkles className="w-5 h-5 text-indigo-600" />
                   </div>
                )}
                
                {/* Chat Bubble Structure */}
                <div className={`max-w-[85%] rounded-2xl p-6 ${
                  msg.role === 'user' 
                  ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md rounded-tr-sm' 
                  : 'bg-white border border-slate-200 shadow-sm rounded-tl-sm'
                }`}>
                   <p className={`text-[16px] font-medium leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'text-white' : 'text-slate-800'}`}>
                     {msg.role === 'assistant' ? <TypewriterText text={msg.content} /> : msg.content}
                   </p>
                   
                   {/* Citation Badges Map - Critical Requirement */}
                   {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                     <div className="mt-6 pt-5 border-t border-slate-100">
                        <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-3">
                           <FileText className="w-3.5 h-3.5" /> Sources Cited
                        </div>
                        <div className="flex flex-wrap gap-2">
                           {msg.sources.map((src, idx) => (
                              <span key={idx} className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-sm">
                                {src}
                              </span>
                           ))}
                        </div>
                     </div>
                   )}
                </div>

                {/* User Avatar */}
                {msg.role === 'user' && (
                   <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 shadow-sm mt-1">
                      <User className="w-5 h-5 text-white" />
                   </div>
                )}
              </div>
            ))
          )}
          
          {/* Skeleton Pulse Loading State */}
          {loading && (
            <div className="flex gap-4 justify-start animate-in fade-in duration-300">
               <div className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center border border-indigo-200 shadow-sm mt-1">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
               </div>
               <div className="bg-white border border-slate-200 shadow-sm rounded-2xl rounded-tl-sm p-6 flex flex-col gap-3 min-w-[300px]">
                   <div className="flex items-center gap-3 text-sm font-semibold text-indigo-500 mb-1">
                     <Loader2 className="w-4 h-4 animate-spin" /> Synthesizing Vector Context...
                   </div>
                   <div className="space-y-2.5">
                      <div className="h-2.5 bg-slate-100 rounded-full w-full animate-pulse"></div>
                      <div className="h-2.5 bg-slate-100 rounded-full w-5/6 animate-pulse" style={{ animationDelay: '150ms' }}></div>
                      <div className="h-2.5 bg-slate-100 rounded-full w-4/6 animate-pulse" style={{ animationDelay: '300ms' }}></div>
                   </div>
               </div>
            </div>
          )}
        </div>

        {/* Bottom Sticky Input Block */}
        <div className="p-5 bg-white border-t border-slate-200">
          <form onSubmit={handleSubmit} className="relative flex items-center mx-auto">
             <input 
               type="text"
               value={input}
               onChange={(e) => setInput(e.target.value)}
               placeholder="Chat with your documents... e.g., 'What themes emerge from Book A?'"
               className="w-full pl-6 pr-16 py-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 focus:bg-white font-semibold text-slate-800 shadow-inner transition-all"
               disabled={loading}
             />
             <button 
               type="submit"
               disabled={!input.trim() || loading}
               className="absolute right-2.5 p-3 bg-indigo-600 text-white rounded-[0.9rem] hover:bg-indigo-700 hover:shadow-md disabled:bg-slate-300 disabled:cursor-not-allowed transition-all shadow-sm"
             >
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Send className="w-5 h-5 ml-0.5" />}
             </button>
          </form>
        </div>
      </div>
  );
}
