import uuid
from django.db import models

class Book(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255, db_index=True)
    author = models.CharField(max_length=255, null=True, blank=True)
    rating = models.FloatField(null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    book_url = models.URLField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    ai_summary = models.TextField(null=True, blank=True)
    ai_recommendation = models.TextField(null=True, blank=True)

    def __str__(self):
        return self.title
