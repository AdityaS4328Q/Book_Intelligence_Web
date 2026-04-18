import hashlib
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.core.cache import cache

from .models import Book
from .serializers import BookSerializer
from . import rag_service
from . import llm_service

class BookListAPIView(generics.ListAPIView):
    """
    GET /api/books/
    Retrieves a list of all scraped books.
    """
    queryset = Book.objects.all().order_by('-created_at')
    serializer_class = BookSerializer

class BookDetailAPIView(generics.RetrieveAPIView):
    """
    GET /api/books/<uuid:pk>/
    Retrieves the details of a single book by its primary key.
    """
    queryset = Book.objects.all()
    serializer_class = BookSerializer

class ProcessBookAPIView(APIView):
    """
    POST /api/books/process/
    Retrieves a book by id, extracts description chunks into ChromaDB, 
    and uses an LLM to generate a rich summary and recommendations.
    """
    def post(self, request):
        book_id = request.data.get('book_id')
        force_reload = request.data.get('force_reload', False)
        
        if not book_id:
            return Response({"error": "book_id is required."}, status=status.HTTP_400_BAD_REQUEST)
        
        book = get_object_or_404(Book, id=book_id)
        
        # Skip processing if already processed and not forcing a reload
        if book.ai_summary and not force_reload and "Error" not in book.ai_summary:
            return Response({
                "message": f"Already processed '{book.title}'",
                "ai_summary": book.ai_summary,
                "ai_recommendation": book.ai_recommendation
            }, status=status.HTTP_200_OK)
        
        # --- RAG Indexing ---
        try:
            rag_service.index_book(book)
        except Exception as e:
            return Response({"error": f"Failed to index book chunks: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
        # --- LLM Insights ---
        insights = llm_service.generate_book_insights(book.title, book.description)
        
        # Extracted insights or fallback texts
        summary = insights.get('summary', 'Summary generation failed.')
        recommendation = insights.get('recommendation', 'Recommendation generation failed.')
        
        # Save updates to the DB
        book.ai_summary = summary
        book.ai_recommendation = recommendation
        book.save()
        
        return Response({
            "message": f"Successfully processed '{book.title}'",
            "ai_summary": book.ai_summary,
            "ai_recommendation": book.ai_recommendation
        }, status=status.HTTP_200_OK)


class QueryAPIView(APIView):
    """
    POST /api/query/
    Accepts a question, performs semantic search to retrieve book chunks, 
    and streams them to the LLM to provide a cited answer. Incorporates Caching.
    """
    def post(self, request):
        question = request.data.get('question')
        if not question:
            return Response({"error": "question is required."}, status=status.HTTP_400_BAD_REQUEST)
            
        # 1. Caching Layer Configuration
        question_hash = hashlib.md5(question.encode('utf-8')).hexdigest()
        cache_key = f"rag_query_{question_hash}"
        
        cached_response = cache.get(cache_key)
        if cached_response:
            return Response({
                "answer": cached_response['answer'],
                "sources": cached_response['sources'],
                "cached": True
            }, status=status.HTTP_200_OK)
            
        # 2. RAG Retrieval Phase
        try:
            retrieved_chunks = rag_service.retrieve_context(question, top_k=3)
        except Exception as e:
             return Response({"error": f"Failed retrieving context from Chroma: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
             
        if not retrieved_chunks:
            return Response({"answer": "No relevant context found in the knowledge base.", "sources": []}, status=status.HTTP_200_OK)
            
        # 3. LLM Answer Formulation
        answer = llm_service.answer_rag_query(question, retrieved_chunks)
        
        # Extract unique source names
        sources = list(set([chunk.get("metadata", {}).get("title", 'Unknown') for chunk in retrieved_chunks]))
        
        # 4. Save success result to cache for 1 hour
        cache_data = {"answer": answer, "sources": sources}
        cache.set(cache_key, cache_data, timeout=3600)
        
        return Response({
            "answer": answer,
            "sources": sources,
            "cached": False
        }, status=status.HTTP_200_OK)
