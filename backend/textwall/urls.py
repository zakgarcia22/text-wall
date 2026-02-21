from django.urls import path, re_path
from wall import views

urlpatterns = [
    path("api/messages/", views.MessageListView.as_view(), name="message-list"),
    path("api/messages/create/", views.MessageCreateView.as_view(), name="message-create"),
    # Catch-all: serve React's index.html for any non-API route
    re_path(r"^(?!api/).*$", views.index, name="index"),
]
