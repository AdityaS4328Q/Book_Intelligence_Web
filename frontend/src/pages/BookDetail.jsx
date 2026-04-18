import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Sparkles, ArrowLeft, Loader2, Book, Star } from 'lucide-react';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  const fetchBook = async () => {
    try {
      const response = await axios.get(`http://127.0.0.1:8000/api/books/${id}/`);
      setBook(response.data);
    } catch (err) {
      setError('Failed to fetch document details from Django Core.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBook();
  }, [id]);

  const processAI = async () => {
    setProcessing(true);
    try {
      await axios.post('http://127.0.0.1:8000/api/books/process/', { book_id: id, force_reload: true });
      // Re-fetch to pull the deeply generated insights
      await fetchBook();
    } catch (err) {
      alert("Failed to process AI Insights. Ensure your API key is correctly configured server-side.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return (
      <div className="flex justify-center items-center h-[50vh]">
           <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
      </div>
  );
  if (error) return <div className="text-red-500 font-bold p-8 text-center">{error}</div>;
  if (!book) return null;

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in zoom-in-95 duration-500 ease-out">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-gray-900 mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Intelligence Base
      </Link>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-8 md:p-12 border-b border-gray-100">
           <div className="flex flex-wrap gap-4 mb-5">
              <span className="inline-flex items-center gap-1.5 text-sm font-extrabold px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100/50 shadow-sm">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  {book.rating || 'N/A'} Rating
              </span>
              <span className="inline-flex items-center text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full bg-gray-100 text-gray-500">
                  SYSTEM UID: {book.id.split('-')[0]}
              </span>
           </div>
           
           <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight mb-4">{book.title}</h1>
           
           <p className="text-lg text-gray-500 font-bold flex items-center gap-2.5 mb-10">
               <Book className="w-5 h-5 text-gray-400" />
               {book.author || 'Anonymous Author'}
           </p>

           <div className="prose prose-slate max-w-none">
              <h3 className="text-sm uppercase tracking-widest font-extrabold text-gray-400 mb-3">Original Context Reference</h3>
              <p className="text-gray-700 leading-relaxed font-medium bg-gray-50 p-6 rounded-2xl border border-gray-100">
                 {book.description || 'No structural context available in the database.'}
              </p>
           </div>
        </div>

        <div className="p-8 md:p-12 bg-slate-50/50">
           <h3 className="text-xl font-extrabold text-gray-900 mb-6 flex items-center gap-2.5">
               <Sparkles className="w-5 h-5 text-indigo-500" />
               Cognitive Insights Block
           </h3>

           {book.ai_summary && !book.ai_summary.includes('Error') ? (
             <div className="space-y-6">
                {book.ai_summary && (
                    <div className="bg-white p-6 rounded-2xl border border-indigo-100 shadow-sm relative overflow-hidden">
                       <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                       <h4 className="text-sm uppercase tracking-wider font-extrabold text-indigo-400 mb-2.5 flex items-center gap-2">
                           Executive Summary
                       </h4>
                       <p className="text-gray-800 font-semibold leading-relaxed">{book.ai_summary}</p>
                    </div>
                )}
                {book.ai_recommendation && (
                    <div className="bg-white p-6 rounded-2xl border border-blue-100 shadow-sm relative overflow-hidden">
                       <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                       <h4 className="text-sm uppercase tracking-wider font-extrabold text-blue-400 mb-2.5">
                           Algorithmic Recommendation
                       </h4>
                       <p className="text-gray-800 font-semibold leading-relaxed">{book.ai_recommendation}</p>
                    </div>
                )}
             </div>
           ) : (
             <div className="bg-white p-10 rounded-3xl border border-gray-200 shadow-sm text-center flex flex-col items-center">
                {book.ai_summary && book.ai_summary.includes('Error') ? (
                    <div className="mb-6 w-full p-6 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800">
                        <p className="font-extrabold text-lg mb-2">Previous LLM Extraction Failed:</p>
                        <p className="text-sm font-medium">{book.ai_summary}</p>
                    </div>
                ) : (
                    <p className="text-gray-500 mb-6 font-medium text-lg">No cognitive processing has been executed on this document yet.</p>
                )}
                {processing ? (
                   <div className="w-full max-w-lg mt-2 mx-auto p-6 bg-white border border-indigo-100 rounded-2xl shadow-sm">
                        <div className="animate-pulse flex flex-col items-center gap-4 w-full">
                           <div className="h-4 bg-indigo-200/60 rounded-full w-2/4 mb-1"></div>
                           <div className="h-3 bg-slate-100 rounded-full w-full"></div>
                           <div className="h-3 bg-slate-100 rounded-full w-5/6"></div>
                           <div className="h-3 bg-slate-100 rounded-full w-4/6"></div>
                        </div>
                        <p className="text-indigo-500 font-extrabold mt-5 animate-pulse text-sm flex items-center justify-center gap-2">
                           <Loader2 className="w-4 h-4 animate-spin" /> Simulating Intelligence Load...
                        </p>
                   </div>
                ) : (
                    <button 
                      onClick={processAI}
                      disabled={processing}
                      className={`inline-flex items-center gap-2.5 text-white font-bold py-3.5 px-8 rounded-xl hover:shadow-md transition-all shadow-sm focus:ring-4 disabled:opacity-50 disabled:cursor-not-allowed ${book.ai_summary && book.ai_summary.includes('Error') ? 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-200' : 'bg-gray-900 hover:bg-gray-800 focus:ring-gray-200'}`}
                    >
                         <Sparkles className="w-5 h-5" />
                         {book.ai_summary && book.ai_summary.includes('Error') ? 'Regenerate Insight' : 'Generate AI Insights'}
                    </button>
                )}
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
