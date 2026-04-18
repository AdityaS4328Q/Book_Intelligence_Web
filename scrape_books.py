import os
import sys
import time
from urllib.parse import urljoin

# Setup Django ORM context
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ergosphere_core.settings')

import django
django.setup()

# Import the model AFTER django setup
from book_intelligence.models import Book

# Selenium imports
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.options import Options
from selenium.common.exceptions import NoSuchElementException, WebDriverException

def get_rating_from_classes(class_string):
    """Convert class names like 'star-rating Three' to a float."""
    rating_map = {
        'One': 1.0,
        'Two': 2.0,
        'Three': 3.0,
        'Four': 4.0,
        'Five': 5.0
    }
    if not class_string:
        return None
        
    classes = class_string.split()
    for cls in classes:
        if cls in rating_map:
            return rating_map[cls]
    return None

def scrape_books():
    """
    Automates the process of opening browser, navigating to the bookstore,
    and scraping basic information and descriptions to populate the database.
    """
    options = Options()
    # Runs Chrome in headless mode for speed and background execution
    options.add_argument('--headless') 
    options.add_argument('--disable-gpu')
    options.add_argument('--log-level=3')
    
    driver = webdriver.Chrome(options=options)
    base_url = "http://books.toscrape.com/"
    
    print("Navigating to the bookstore...")
    
    try:
        driver.get(base_url)
        time.sleep(2) # Give the page a moment to load
        
        # Grab the product pods (usually 20 per page)
        book_pods = driver.find_elements(By.CSS_SELECTOR, "article.product_pod")
        
        books_data = []
        
        print(f"Found {len(book_pods)} books on the main page. Extracting basic info...")
        
        for pod in book_pods:
            try:
                # Title and URL
                a_tag = pod.find_element(By.CSS_SELECTOR, "h3 a")
                title = a_tag.get_attribute('title')
                if not title:
                    title = a_tag.text
                    
                relative_url = a_tag.get_attribute('href')
                absolute_url = urljoin(base_url, relative_url)
                
                # Rating
                p_tag = pod.find_element(By.CSS_SELECTOR, "p.star-rating")
                class_string = p_tag.get_attribute('class')
                rating = get_rating_from_classes(class_string)
                
                books_data.append({
                    'title': title,
                    'url': absolute_url,
                    'rating': rating
                })
            except NoSuchElementException as e:
                print(f"Missing element while parsing a book pod: {e}")
                continue
        
        print("Extracting descriptions and saving to the database...")
        
        # Visit each book's detail page to get description and then save to DB
        for book in books_data:
            description = None
            try:
                driver.get(book['url'])
                time.sleep(0.5) # Don't overwhelm the server
                
                try:
                    # Description is usually right after the <div id="product_description">
                    desc_el = driver.find_element(By.XPATH, "//div[@id='product_description']/following-sibling::p")
                    description = desc_el.text
                except NoSuchElementException:
                    # Some books might not have a description
                    pass
                
                # Save to Django Database using update_or_create based on URL
                obj, created = Book.objects.update_or_create(
                    book_url=book['url'],
                    defaults={
                        'title': book['title'],
                        'rating': book['rating'],
                        'description': description,
                    }
                )
                
                action = "Created" if created else "Updated"
                print(f"[{action}] {book['title']} (Rating: {book['rating']})")
                
            except WebDriverException as e:
                print(f"Failed to fetch details for {book['title']}: {e}")
            except Exception as e:
                print(f"Failed to save {book['title']} to database: {e}")
                
    finally:
        print("Closing the browser...")
        driver.quit()

if __name__ == '__main__':
    scrape_books()
