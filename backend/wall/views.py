from django.http import HttpResponse
from django.template import loader
from rest_framework import generics
from .models import Message
from .serializers import MessageSerializer


class MessageListView(generics.ListAPIView):
    serializer_class = MessageSerializer
    queryset = Message.objects.all()[:100]


class MessageCreateView(generics.CreateAPIView):
    serializer_class = MessageSerializer

    def perform_create(self, serializer):
        ip = self.get_client_ip()
        serializer.save(ip_hash=Message.hash_ip(ip))

    def get_client_ip(self):
        x_forwarded = self.request.META.get("HTTP_X_FORWARDED_FOR")
        if x_forwarded:
            return x_forwarded.split(",")[0].strip()
        return self.request.META.get("REMOTE_ADDR", "unknown")


def index(request):
    try:
        template = loader.get_template("index.html")
        return HttpResponse(template.render({}, request))
    except Exception:
        return HttpResponse(
            "<h1>Text Wall</h1><p>Frontend not built yet. Run npm run build in the frontend directory.</p>"
        )
