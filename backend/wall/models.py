import hashlib
from django.db import models


class Message(models.Model):
    text = models.CharField(max_length=500)
    author = models.CharField(max_length=50, default="Anonymous")
    created_at = models.DateTimeField(auto_now_add=True)
    ip_hash = models.CharField(max_length=64, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.author}: {self.text[:50]}"

    @staticmethod
    def hash_ip(ip_address: str) -> str:
        return hashlib.sha256(ip_address.encode()).hexdigest()
