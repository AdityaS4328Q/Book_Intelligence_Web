import os
from django.core.management.base import BaseCommand
from book_intelligence.models import Book

class Command(BaseCommand):
    help = 'Check the database for books and print a sample of their details.'

    def handle(self, *args, **kwargs):
        book_count = Book.objects.count()
        
        if book_count == 0:
            self.stdout.write(self.style.ERROR("Empty Database! 0 books found."))
            self.stdout.write(self.style.WARNING("-> Please run `python scrape_books.py` first to populate the database."))
            self.stdout.write(self.style.WARNING("-> Once scraped, you can run this command again."))
            return

        self.stdout.write(self.style.SUCCESS(f"=== Database Check: {book_count} books found! ==="))
        
        # Grab the first 3 books
        books = Book.objects.all()[:3]
        for idx, book in enumerate(books, start=1):
            # Evaluate if a valid description exists
            has_description = bool(book.description and str(book.description).strip())
            
            self.stdout.write(self.style.NOTICE(f"\n[Book {idx}]"))
            self.stdout.write(f"  Title      : {book.title}")
            self.stdout.write(f"  Author     : {book.author or 'Unknown'}")
            self.stdout.write(f"  Rating     : {book.rating or 'None'}")
            
            # Format the boolean gracefully
            desc_text = self.style.SUCCESS('True') if has_description else self.style.ERROR('False')
            self.stdout.write(f"  Description: {desc_text}")
            
        self.stdout.write(self.style.SUCCESS("\nDB Check complete!"))
