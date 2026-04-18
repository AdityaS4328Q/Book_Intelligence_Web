from django.urls import path
from . import views

urlpatterns = [
    # Retrieve all or specific books setup
    path('books/', views.BookListAPIView.as_view(), name='book-list'),
    path('books/<uuid:pk>/', views.BookDetailAPIView.as_view(), name='book-detail'),
    
    # AI processing endpoint
    path('books/process/', views.ProcessBookAPIView.as_view(), name='book-process'),
    
    # RAG querying endpoints
    path('query/', views.QueryAPIView.as_view(), name='query'),
]
