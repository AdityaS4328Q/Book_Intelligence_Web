import { useState } from 'react';
import axios from 'axios';
import { Search, Loader2, Compass, FileText, CheckCircle2 } from 'lucide-react';

export default function QA() {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleQuery = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/query/', { question });
      setResult(response.data);
    } catch (err) {
      setError('System Error: Failed to hit the RAG Inference engine. Check your API bindings.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-700 ease-out">
       
       {/* Hero Header */}
       <div className="text-center space-y-5 pt-8">
           <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-blue-50 text-blue-600 mb-2 shadow-inner border border-blue-100">
               <Compass className="w-10 h-10" />
           </div>
           <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight">Deep Query System</h1>
           <p className="text-xl text-gray-500 font-medium">Chat directly with your documented inventory via semantic retrieval.</p>
       </div>

       {/* Chat Input Engine */}
       <div className="bg-white p-2.5 rounded-[2rem] shadow-sm hover:shadow-md transition-shadow border border-gray-200 relative group focus-within:ring-4 focus-within:ring-indigo-100">
          <form onSubmit={handleQuery} className="flex relative">
            <div className="absolute inset-y-0 left-3 pl-4 flex items-center pointer-events-none">
              <Search className="h-6 w-6 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
            </div>
            <input 
               type="text" 
               className="w-full pl-16 pr-36 py-5 rounded-[1.5rem] text-lg bg-transparent focus:outline-none placeholder-gray-400 font-medium text-gray-900"
               placeholder="Example: What are the main narratives of these books?"
               value={question}
               onChange={(e) => setQuestion(e.target.value)}
               disabled={loading}
            />
            <div className="absolute inset-y-0 right-2 flex items-center">
                <button 
                  type="submit"
                  disabled={loading || !question.trim()}
                  className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold py-3.5 px-8 rounded-2xl hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Execute'}
                </button>
            </div>
          </form>
       </div>

       {/* Error Block */}
       {error && (
         <div className="p-6 bg-red-50 border border-red-200 rounded-3xl text-red-700 text-center font-bold shadow-sm">
            {error}
         </div>
       )}

       {/* RAG Synthesis Result Block */}
       {result && (
         <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8 md:p-12 animate-in slide-in-from-bottom-8 duration-500 ease-out mt-8">
             <div className="flex items-center justify-between mb-8">
                 <h3 className="text-sm font-extrabold uppercase tracking-widest text-indigo-500 flex items-center gap-2">
                     <CheckCircle2 className="w-5 h-5" /> 
                     Dynamic LLM Synthesis
                 </h3>
                 
                 {/* Elegantly flag if caching saved the computation */}
                 {result.cached && (
                     <div className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-200 shadow-sm">
                        ⚡ Hot Cache Hit
                     </div>
                 )}
             </div>

             <div className="prose prose-lg prose-slate max-w-none mb-12">
                 <p className="text-gray-800 leading-relaxed font-medium whitespace-pre-wrap text-lg">
                    {result.answer}
                 </p>
             </div>

             {/* Semantic Sources Citation Engine */}
             <div className="bg-slate-50/50 -mx-8 md:-mx-12 -mb-8 md:-mb-12 p-8 md:p-12 border-t border-gray-100 rounded-b-3xl">
                 <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-5 flex items-center gap-2">
                     <FileText className="w-4 h-4" /> 
                     Underlying Citations Used
                 </h4>
                 
                 {result.sources && result.sources.length > 0 ? (
                     <div className="flex flex-wrap gap-2.5">
                        {result.sources.map((source, idx) => (
                           <span key={idx} className="inline-flex items-center px-4 py-2 rounded-xl text-sm font-bold bg-white text-slate-700 border border-slate-200 shadow-sm transition-transform hover:-translate-y-0.5">
                              {source}
                           </span>
                        ))}
                     </div>
                 ) : (
                    <span className="text-gray-400 font-medium italic text-sm">
                        No structural context bindings were detected for this answer.
                    </span>
                 )}
             </div>
         </div>
       )}
    </div>
  );
}
