import os
import chromadb
from sentence_transformers import SentenceTransformer
from langchain_text_splitters import RecursiveCharacterTextSplitter

# 1. Configuration & Paths
# We'll place the chroma_db directory in the root of the project
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROMA_DB_DIR = os.path.join(BASE_DIR, 'chroma_db')
MODEL_NAME = 'all-MiniLM-L6-v2'

# 2. Initialization
# Initialize Persistent ChromaDB Client
chroma_client = chromadb.PersistentClient(path=CHROMA_DB_DIR)
collection = chroma_client.get_or_create_collection(name="book_chunks")

# Initialize the embedding model
embedding_model = SentenceTransformer(MODEL_NAME)

# Initialize the text splitter
text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,
    chunk_overlap=50,
    length_function=len
)

def index_book(book_instance):
    """
    Takes a Django Book instance, splits its description into chunks,
    generates embeddings, and stores them in ChromaDB with citation metadata.
    """
    description = book_instance.description
    
    if not description:
        # Skip if the book has no description
        return
        
    # Split description into chunks
    chunks = text_splitter.split_text(description)
    if not chunks:
        return
        
    # Generate embeddings
    embeddings = embedding_model.encode(chunks).tolist()
    
    # Prepare data for insertion
    ids = [f"{book_instance.id}_chunk_{i}" for i in range(len(chunks))]
    metadatas = [
        {
            "book_id": str(book_instance.id),
            "title": book_instance.title
        } for _ in chunks
    ]
    
    # Upsert the chunks into ChromaDB
    collection.upsert(
        documents=chunks,
        embeddings=embeddings,
        metadatas=metadatas,
        ids=ids
    )

def retrieve_context(query, top_k=3):
    """
    Takes a string query, embeds it, and retrieves the top_k most relevant 
    text chunks along with their metadata for source citations.
    """
    # Embed the query
    query_embedding = embedding_model.encode([query]).tolist()
    
    # Query Chroma
    results = collection.query(
        query_embeddings=query_embedding,
        n_results=top_k
    )
    
    retrieved_contexts = []
    
    # Chroma returns lists of lists depending on how many queries you send.
    # Since we send exactly 1 query, we take the [0]th element.
    if results and 'documents' in results and results['documents']:
        documents = results['documents'][0]
        metadatas = results['metadatas'][0]
        
        for doc, meta in zip(documents, metadatas):
            retrieved_contexts.append({
                "text": doc,
                "metadata": meta
            })
            
    return retrieved_contexts
