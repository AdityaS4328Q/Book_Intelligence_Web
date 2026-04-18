import { useState, useEffect } from 'react';
import axios from 'axios';
import { Book, Star, ExternalLink, BookOpen, Fingerprint } from 'lucide-react';
import { Link } from 'react-router-dom';

const truncateText = (text, maxLength) => {
  if (!text) return 'No description structurally formatted.';
  if (text.length <= maxLength) return text;
  return text.substr(0, maxLength).trim() + '...';
};

export default function Dashboard() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBooks = async () => {
        // Minimum delay to showcase the luxury skeleton wrapper!
      await new Promise(r => setTimeout(r, 600)); 
      try {
        const response = await axios.get('http://127.0.0.1:8000/api/books/');
        const data = response.data.results ? response.data.results : response.data;
        setBooks(data);
      } catch (err) {
        setError('Failed to securely link to API Engine. Ensure the Django server is operational.');
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-700">
        <div className="flex items-center justify-between animate-pulse">
            <div className="h-10 w-64 bg-slate-200 rounded-lg"></div>
            <div className="h-6 w-32 bg-slate-200 rounded-lg"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between animate-pulse h-[360px]">
              <div className="space-y-5">
                 <div className="h-6 w-1/4 bg-slate-100 rounded-full"></div>
                 <div className="h-8 w-11/12 bg-slate-200 rounded-lg"></div>
                 <div className="h-4 w-3/4 bg-slate-100 rounded-full"></div>
                 <div className="pt-4 space-y-3">
                    <div className="h-3.5 w-full bg-slate-100 rounded-full"></div>
                    <div className="h-3.5 w-full bg-slate-100 rounded-full"></div>
                    <div className="h-3.5 w-4/6 bg-slate-100 rounded-full"></div>
                 </div>
              </div>
              <div className="mt-auto pt-6 flex gap-2">
                <div className="h-11 w-full bg-slate-100 rounded-xl"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full p-10 bg-rose-50/50 border border-rose-100 rounded-2xl text-rose-800 text-center flex flex-col items-center justify-center min-h-[40vh]">
         <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm border border-rose-100 mb-5">
             <BookOpen className="w-8 h-8 text-rose-500" />
         </div>
         <h2 className="text-2xl font-bold mb-3 tracking-tight">API Core Offline</h2>
         <p className="text-rose-600 font-medium max-w-md">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500 ease-out">
      <div className="flex flex-col gap-2 pb-6 border-b border-slate-200/60">
           <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
               Knowledge Base
           </h2>
           <p className="text-slate-500 text-base font-medium flex items-center gap-2">
               <Fingerprint className="w-4 h-4 text-indigo-400" />
               Indexed {books.length} documents ready for structural RAG operations and cognitive extraction.
           </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {books.map((book) => (
          <div key={book.id} className="group bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-200 flex flex-col overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            
            <div className="p-6 flex-grow flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100/50">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  {book.rating || 'N/A'}
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-300">
                  {book.id.split('-')[0]}
                </span>
              </div>
              
              <h3 className="text-xl font-extrabold text-slate-900 leading-tight mb-2 line-clamp-2" title={book.title}>
                {book.title}
              </h3>
              
              <p className="text-sm font-semibold text-slate-500 mb-5 flex items-center gap-2">
                <Book className="w-4 h-4 text-slate-400" />
                {book.author || 'Anonymous'}
              </p>
              
              <p className="text-sm text-slate-600 leading-relaxed font-medium flex-grow">
                {truncateText(book.description, 130)}
              </p>
            </div>
            
            <div className="px-6 pb-6 pt-3 bg-slate-50/50 mt-auto">
              {book.ai_summary && (
                <div className={`mb-4 p-3 border rounded-xl text-xs leading-normal ${book.ai_summary.includes('Error') ? 'bg-amber-50/50 border-amber-200 text-amber-900' : 'bg-indigo-50/50 border-indigo-100 text-indigo-900'}`}>
                   <p className="font-bold flex items-center gap-1.5 mb-1.5">
                       <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${book.ai_summary.includes('Error') ? 'bg-amber-500' : 'bg-indigo-500'}`}></span>
                       {book.ai_summary.includes('Error') ? 'AI Insight Failed' : 'AI Insight Ready'}
                   </p>
                   {truncateText(book.ai_summary, 60)}
                </div>
              )}

              <Link 
                to={`/book/${book.id}`}
                className={`w-full flex items-center justify-center gap-2 bg-white border text-sm font-bold py-3 px-4 rounded-xl shadow-sm transition-all duration-200 ${book.ai_summary && book.ai_summary.includes('Error') ? 'border-amber-300 text-amber-700 hover:bg-amber-50' : 'border-slate-300 text-slate-700 hover:bg-slate-800 hover:text-white hover:border-slate-800'}`}
              >
                {book.ai_summary && book.ai_summary.includes('Error') ? 'Regenerate Insight' : 'Launch Intelligence'}
                <ExternalLink className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
