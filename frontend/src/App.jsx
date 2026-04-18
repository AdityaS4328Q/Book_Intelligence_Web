import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, Bell, Settings, Star, FileText, Sparkles, Lightbulb, 
  TrendingDown, Shield, Send, Bot, FolderArchive, Clock, Zap,
  User, Loader2, AlertCircle, RefreshCw, X
} from 'lucide-react';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

// --- API Configuration ---
const API_BASE_URL = 'http://127.0.0.1:8000/api';

// --- Custom Typewriter Component ---
const TypewriterMarkdown = ({ content, isNew }) => {
  const [displayed, setDisplayed] = useState(isNew ? '' : content);

  useEffect(() => {
    if (!isNew) {
      setDisplayed(content);
      return;
    }
    
    let i = 0;
    const timer = setInterval(() => {
      if (i < content.length) {
        setDisplayed(content.slice(0, i + 1));
        i++;
      } else {
        clearInterval(timer);
      }
    }, 15);
    return () => clearInterval(timer);
  }, [content, isNew]);

  return <ReactMarkdown>{displayed}</ReactMarkdown>;
};

// --- Components ---
const Header = ({ currentView, setView }) => (
  <nav className="glass sticky top-0 z-50 px-8 h-16 flex justify-between items-center w-full bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
    <div className="flex items-center gap-8">
      <div className="text-xl font-bold tracking-tight text-slate-100">
        Ergosphere <span className="text-indigo-500">Intelligence</span>
      </div>
      <div className="hidden md:flex items-center gap-1 h-full pt-1">
        {[
          { id: 'knowledge-base', label: 'Knowledge Base' },
          { id: 'deep-query', label: 'Deep Query RAG' }
        ].map((v) => (
          <button
            key={v.id}
            onClick={() => setView(v.id)}
            className={cn(
              "px-4 py-2 text-xs uppercase tracking-widest font-semibold transition-all relative",
              currentView === v.id ? "text-indigo-400" : "text-slate-500 hover:text-slate-200"
            )}
          >
            {v.label}
            {currentView === v.id && (
              <motion.div 
                layoutId="activeTab"
                className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"
              />
            )}
          </button>
        ))}
      </div>
    </div>
    
    <div className="flex items-center gap-3 text-slate-400">
      <button className="p-2 rounded-full hover:bg-slate-800 transition-colors">
        <Bell size={20} />
      </button>
      <button className="p-2 rounded-full hover:bg-slate-800 transition-colors">
        <Settings size={20} />
      </button>
      <div className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-slate-700 ml-2 bg-slate-800 flex items-center justify-center">
        <User size={16} className="text-slate-400" />
      </div>
    </div>
  </nav>
);

const DeepQueryRAG = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Welcome to the Deep Query RAG interface. I am connected to the Ergosphere Knowledge Base. How can I assist you with your data today?', isNew: false },
  ]);
  const [input, setInput] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || isQuerying) return;
    
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg, isNew: false }]);
    setIsQuerying(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/query/`, { question: userMsg });
      setMessages(prev => [
        ...prev, 
        { 
          role: 'assistant', 
          content: response.data.answer || "I couldn't find an answer.", 
          sources: response.data.sources,
          isNew: true 
        }
      ]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ **System Error**: Unable to connect to the LLM backend.', isNew: true }]);
    } finally {
      setIsQuerying(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-64px)] overflow-hidden relative bg-slate-950">
      <div className="flex-1 overflow-y-auto px-6 py-12 space-y-8 pb-32 max-w-4xl mx-auto w-full">
        {messages.map((msg, i) => (
          <div key={i} className={cn("flex gap-4 w-full", msg.role === 'user' ? "flex-row-reverse" : "flex-row")}>
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm",
              msg.role === 'user' ? "bg-indigo-600 text-white" : "bg-slate-800 text-indigo-400 border border-slate-700"
            )}>
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            
            <div className={cn(
              "max-w-[85%] p-6 rounded-2xl shadow-sm border",
              msg.role === 'user' ? "bg-indigo-600 text-white ml-auto border-transparent shadow-indigo-900/20" : "bg-slate-900 border-slate-800 text-slate-300"
            )}>
              <div className={cn("prose prose-sm max-w-none leading-relaxed prose-invert", msg.role === 'user' && "text-white")}>
                <TypewriterMarkdown content={msg.content} isNew={msg.isNew} />
              </div>

              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-6 pt-4 border-t border-slate-800">
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Sources Cited</p>
                  <div className="flex flex-wrap gap-2">
                    {msg.sources.map(s => (
                      <span key={s} className="px-3 py-1.5 bg-indigo-950/50 border border-indigo-500/30 text-indigo-300 text-xs font-medium rounded-full flex items-center gap-1.5">
                        <FileText size={12} />
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {isQuerying && (
          <div className="flex gap-4 w-full flex-row">
             <div className="w-8 h-8 rounded-full bg-slate-800 text-indigo-400 border border-slate-700 flex items-center justify-center shrink-0 animate-pulse">
                <Bot size={16} />
             </div>
             <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-2 text-slate-400">
                <Loader2 size={16} className="animate-spin text-indigo-500" /> Retrieving context and generating answer...
             </div>
          </div>
        )}
      </div>

      <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent">
        <div className="max-w-3xl mx-auto relative group shadow-2xl rounded-2xl">
          <div className="bg-slate-900 rounded-2xl flex items-end border border-slate-700 transition-all p-2 focus-within:ring-1 focus-within:ring-indigo-500/50 focus-within:border-indigo-500 shadow-xl">
            <textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }}}
              className="w-full bg-transparent border-none focus:ring-0 text-slate-100 p-3 max-h-32 min-h-[48px] resize-none text-sm placeholder-slate-500 outline-none"
              placeholder="Ask a complex query across your documents..."
              rows={1}
            />
            <button 
              onClick={handleSend}
              disabled={isQuerying || !input.trim()}
              className="w-12 h-12 shrink-0 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors m-1 shadow-lg shadow-indigo-900/50"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [view, setView] = useState('knowledge-base');
  const [books, setBooks] = useState([]);
  const [processingId, setProcessingId] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);

  const fetchBooks = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/books/`);
      // Handle both paginated (res.data.results) and flat (res.data) responses
      const data = res.data.results ? res.data.results : res.data;
      setBooks(data);
    } catch (err) {
      console.error("Failed to fetch books", err);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleProcess = async (bookId, isError) => {
    setProcessingId(bookId);
    try {
      await axios.post(`${API_BASE_URL}/books/process/`, { 
        book_id: bookId, 
        force_reload: isError 
      });
      await fetchBooks();
    } catch (err) {
      console.error("Failed to process book", err);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans text-slate-100 selection:bg-indigo-500/30">
      <Header currentView={view} setView={setView} />
      <main className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          {view === 'knowledge-base' ? (
            <motion.div 
              key="kb"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full p-8 md:p-12 lg:p-16 max-w-7xl mx-auto"
            >
              <header className="mb-12 border-b border-slate-800 pb-8">
                <div className="text-xs font-bold text-indigo-500 tracking-widest uppercase mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                  Ergosphere Engine Active
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-white">
                  Knowledge Base
                </h1>
                <p className="text-slate-400 text-lg max-w-2xl">
                  Manage and analyze your document corpus. Powered by local LLM operations and structural RAG extraction.
                </p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {books.map((doc, idx) => {
                  const hasInsight = !!doc.ai_summary;
                  const isError = hasInsight && (doc.ai_summary?.includes('Error') || doc.ai_summary?.includes('401') || doc.ai_summary?.includes('400'));
                  const isProcessing = processingId === doc.id;

                  return (
                    <motion.article
                      key={doc.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(idx * 0.05, 0.5) }}
                      onClick={() => setSelectedBook(doc)}
                      className={cn(
                        "bg-slate-900 rounded-2xl p-6 border transition-all duration-300 flex flex-col h-full shadow-lg hover:-translate-y-1 hover:shadow-indigo-500/10 cursor-pointer",
                        isError ? "border-red-900/50" : "border-slate-800 hover:border-slate-700",
                        hasInsight && !isError ? "ring-1 ring-indigo-500/20" : ""
                      )}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-yellow-500 text-xs font-bold">
                          <Star size={12} className="fill-yellow-500" />
                          <span>{doc.rating || 'N/A'}</span>
                        </div>
                        {hasInsight && !isError && (
                          <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-500 bg-indigo-500/10 px-2 py-1 rounded-md border border-indigo-500/20">AI Ready</span>
                        )}
                      </div>

                      <div className="mb-6 flex-grow">
                        <h3 className="font-bold text-xl text-white mb-2">{doc.title}</h3>
                        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-3">{doc.author}</p>
                        <p className="text-sm text-slate-400 leading-relaxed line-clamp-4">
                          {doc.description}
                        </p>
                      </div>

                      {hasInsight && !isError && (
                        <div className="bg-indigo-950/30 rounded-xl p-4 border border-indigo-500/20 mt-auto">
                          <div className="flex items-center gap-2 mb-2">
                            <Lightbulb size={14} className="text-indigo-400" />
                            <h4 className="text-[10px] font-bold tracking-widest uppercase text-indigo-300">Summary</h4>
                          </div>
                          <p className="text-sm text-slate-300 leading-relaxed line-clamp-2">{doc.ai_summary}</p>
                        </div>
                      )}

                      {(!hasInsight || isError) && (
                        <div className="pt-4 mt-auto border-t border-slate-800/50">
                          {isError && (
                            <div className="mb-3 p-2.5 bg-red-950/30 text-red-400 text-xs rounded-lg border border-red-900/50 flex gap-2 items-start">
                              <AlertCircle size={14} className="shrink-0 mt-0.5" />
                              <span className="line-clamp-1">{doc.ai_summary}</span>
                            </div>
                          )}
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleProcess(doc.id, isError); }}
                            disabled={isProcessing}
                            className={cn(
                              "w-full py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-sm",
                              isProcessing ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700" :
                              isError ? "bg-orange-950/50 text-orange-400 hover:bg-orange-900/50 border border-orange-900/50" : 
                              "bg-slate-800 border border-slate-700 text-slate-300 hover:bg-indigo-600 hover:text-white hover:border-indigo-500 hover:shadow-indigo-500/25"
                            )}
                          >
                            {isProcessing ? (
                              <><Loader2 size={16} className="animate-spin text-indigo-400" /> Processing Local AI...</>
                            ) : isError ? (
                              <><RefreshCw size={16} /> Regenerate Insight</>
                            ) : (
                              <><Sparkles size={16} className="text-indigo-400" /> Launch Intelligence</>
                            )}
                          </button>
                        </div>
                      )}
                    </motion.article>
                  );
                })}
              </div>

              {/* --- Full-Screen Detail Modal --- */}
              <AnimatePresence>
                {selectedBook && (() => {
                  const doc = selectedBook;
                  const hasInsight = !!doc.ai_summary;
                  const isError = hasInsight && (doc.ai_summary?.includes('Error') || doc.ai_summary?.includes('401') || doc.ai_summary?.includes('400'));
                  const isProcessing = processingId === doc.id;

                  return (
                    <motion.div
                      key="modal-backdrop"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6"
                      onClick={() => setSelectedBook(null)}
                    >
                      <motion.div
                        key="modal-content"
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl shadow-black/50 relative"
                      >
                        {/* Close Button */}
                        <button
                          onClick={() => setSelectedBook(null)}
                          className="absolute top-5 right-5 z-10 w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                        >
                          <X size={18} />
                        </button>

                        {/* Modal Header */}
                        <div className="p-8 pb-0">
                          <div className="flex items-center gap-3 mb-5">
                            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-yellow-500 text-xs font-bold">
                              <Star size={12} className="fill-yellow-500" />
                              <span>{doc.rating || 'N/A'}</span>
                            </div>
                            {hasInsight && !isError && (
                              <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-500 bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20">AI Processed</span>
                            )}
                          </div>
                          <h2 className="text-3xl font-extrabold text-white tracking-tight mb-2">{doc.title}</h2>
                          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-400 mb-6">{doc.author}</p>
                        </div>

                        {/* Full Description */}
                        <div className="px-8 pb-6">
                          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Full Description</h4>
                          <div className="bg-slate-950/50 rounded-xl p-5 border border-slate-800">
                            <p className="text-sm text-slate-300 leading-relaxed">{doc.description}</p>
                          </div>
                        </div>

                        {/* Cognitive Insight Block */}
                        {hasInsight && !isError && (
                          <div className="px-8 pb-6">
                            <div className="bg-indigo-950/30 rounded-xl p-6 border border-indigo-500/20 backdrop-blur-sm">
                              <div className="flex items-center gap-2 mb-5">
                                <Lightbulb size={16} className="text-indigo-400" />
                                <h4 className="text-xs font-bold tracking-widest uppercase text-indigo-300">Cognitive Insight</h4>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                  <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Executive Summary</h5>
                                  <p className="text-sm text-slate-300 leading-relaxed">{doc.ai_summary}</p>
                                </div>
                                <div>
                                  <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Recommendation</h5>
                                  <div className="bg-slate-900/50 rounded-lg p-3 border border-indigo-500/20 flex gap-3 shadow-inner">
                                    <TrendingDown size={16} className="text-indigo-400 mt-0.5 shrink-0" />
                                    <p className="text-sm text-indigo-300 font-medium">{doc.ai_recommendation}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Process / Regenerate Block */}
                        {(!hasInsight || isError) && (
                          <div className="px-8 pb-8">
                            {isError && (
                              <div className="mb-4 p-3 bg-red-950/30 text-red-400 text-xs rounded-lg border border-red-900/50 flex gap-2 items-start">
                                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                                <span>{doc.ai_summary}</span>
                              </div>
                            )}
                            <button 
                              onClick={() => handleProcess(doc.id, isError)}
                              disabled={isProcessing}
                              className={cn(
                                "w-full py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-sm",
                                isProcessing ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700" :
                                isError ? "bg-orange-950/50 text-orange-400 hover:bg-orange-900/50 border border-orange-900/50" : 
                                "bg-indigo-600 border border-indigo-500 text-white hover:bg-indigo-500 hover:shadow-indigo-500/25"
                              )}
                            >
                              {isProcessing ? (
                                <><Loader2 size={16} className="animate-spin" /> Processing Local AI...</>
                              ) : isError ? (
                                <><RefreshCw size={16} /> Regenerate Insight</>
                              ) : (
                                <><Sparkles size={16} /> Launch Intelligence</>
                              )}
                            </button>
                          </div>
                        )}
                      </motion.div>
                    </motion.div>
                  );
                })()}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div 
              key="dq"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 flex flex-col"
            >
              <DeepQueryRAG />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
