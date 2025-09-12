from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AIJournalEntryViewSet, PathChatView, AIMemoryFragmentViewSet, WorryTransformerSaveMemoryView

router = DefaultRouter()
router.register(r'ai-journal', AIJournalEntryViewSet, basename='ai-journal')
router.register(r'memory/fragments', AIMemoryFragmentViewSet, basename='memory-fragments')

urlpatterns = [
    path('', include(router.urls)),
    path('path-chat/', PathChatView.as_view(), name='path-chat'),
    path('transformer/save-memory/', WorryTransformerSaveMemoryView.as_view(), name='transformer-save-memory'),
]
