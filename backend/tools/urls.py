from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AIJournalEntryViewSet

router = DefaultRouter()
router.register(r'ai-journal', AIJournalEntryViewSet, basename='ai-journal')

urlpatterns = [
    path('', include(router.urls)),
]
