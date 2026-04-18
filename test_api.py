import time
import requests
import json

BASE_URL = "http://127.0.0.1:8000"

def pretty_print(title, response):
    print(f"\n{'-'*50}")
    print(f"--- {title} ---")
    print(f"Status Code: {response.status_code}")
    try:
        data = response.json()
        print(json.dumps(data, indent=2))
        return data
    except ValueError:
        print("Response is not valid JSON:")
        print(response.text[:500])
    print(f"{'-'*50}\n")
    return None

def test_api():
    print("Starting API Test Suite...\nMake sure your Django server is running on localhost:8000")
    
    # ----------------------------------------------------
    # 1. Fetch All Books
    # ----------------------------------------------------
    try:
        print("\nStep 1: Fetching all books... GET /api/books/")
        resp1 = requests.get(f"{BASE_URL}/api/books/")
        data = pretty_print("GET /api/books/", resp1)
        resp1.raise_for_status()
        
        # Handle Pagination (DRF) if present
        if isinstance(data, dict) and 'results' in data:
            books_list = data['results']
        else:
            books_list = data
            
        if not books_list:
            print("Error: The book list is empty. Run `scrape_books.py` first.")
            return
    except requests.exceptions.RequestException as e:
        print(f"Failed to fetch books: {e}")
        return
        
    time.sleep(2)
    
    # ----------------------------------------------------
    # 2. Extract first book ID
    # ----------------------------------------------------
    try:
        book_id = books_list[0]['id']
        book_title = books_list[0]['title']
        print(f"\nStep 2: Extracted first book -> ID: {book_id} | Title: {book_title}")
    except KeyError:
        print("Error: Could not extract book ID from the response.")
        return
        
    time.sleep(2)
    
    # ----------------------------------------------------
    # 3. Process Book (RAG Chunking + LLM Insights)
    # ----------------------------------------------------
    try:
        print("\nStep 3: Processing book... POST /api/books/process/")
        print("Please wait... Generating embeddings and querying the LLM.")
        payload = {"book_id": book_id}
        resp3 = requests.post(f"{BASE_URL}/api/books/process/", json=payload)
        pretty_print("POST /api/books/process/", resp3)
        resp3.raise_for_status()
    except requests.exceptions.RequestException as e:
        print(f"Failed to process book: {e}")
        print("Ensure OPENAI_API_KEY is properly set in your environment if it throws a 500.")
        return
        
    time.sleep(2)
    
    # ----------------------------------------------------
    # 4. First Query (RAG Retrieval)
    # ----------------------------------------------------
    query_payload = {"question": "What is the summary of the book you just processed?"}
    try:
        print("\nStep 4: Querying RAG System (First Pass - No Cache)...")
        start_time_1 = time.time()
        resp4 = requests.post(f"{BASE_URL}/api/query/", json=query_payload)
        end_time_1 = time.time()
        
        elapsed_1 = end_time_1 - start_time_1
        print(f"-> Response Time: {elapsed_1:.2f} seconds")
        pretty_print("POST /api/query/ (Initial)", resp4)
        resp4.raise_for_status()
    except requests.exceptions.RequestException as e:
        print(f"Failed to execute query: {e}")
        return
        
    time.sleep(2)
    
    # ----------------------------------------------------
    # 5. Second Query (Cache Check)
    # ----------------------------------------------------
    try:
        print("\nStep 5: Querying RAG AGAIN to verify caching performance...")
        start_time_2 = time.time()
        resp5 = requests.post(f"{BASE_URL}/api/query/", json=query_payload)
        end_time_2 = time.time()
        
        elapsed_2 = end_time_2 - start_time_2
        print(f"-> Response Time: {elapsed_2:.2f} seconds")
        data5 = pretty_print("POST /api/query/ (Cache Hit)", resp5)
        resp5.raise_for_status()
        
        
        # Summary
        print("\n=== PERFORMANCE SUMMARY ===")
        print(f"Original Time: {elapsed_1:.3f}s")
        print(f"Cached Time  : {elapsed_2:.3f}s")
        if elapsed_2 < elapsed_1:
             print(f"Cache mechanism working perfectly! ({elapsed_1/elapsed_2:.1f}x faster)")
        else:
             print("Cache speedup was not observed. Double check the caching logic.")
             
        if data5 and data5.get('cached') is True:
            print("Flag check: The response cleanly indicated 'cached': True")
            
    except requests.exceptions.RequestException as e:
        print(f"Failed to execute second query: {e}")

if __name__ == '__main__':
    test_api()
