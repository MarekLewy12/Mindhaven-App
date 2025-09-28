from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AIJournalEntryViewSet,
    AIMemoryFragmentViewSet,
    GratitudeJournalEntryViewSet,
    PathChatView,
    EndChatSessionView,
    MoodCheckinView,
    SuccessVaultViewSet,
    AffirmationGeneratorView,
    ActionPlanViewSet
)

router = DefaultRouter()
router.register(r'ai-journal', AIJournalEntryViewSet, basename='ai-journal')
router.register(r'memory/fragments', AIMemoryFragmentViewSet, basename='memory-fragments')
router.register(r'gratitude-journal', GratitudeJournalEntryViewSet, basename='gratitude-journal')
router.register(r'success-vault', SuccessVaultViewSet, basename='success-vault')
router.register(r'action-plans', ActionPlanViewSet, basename='action-plans')

urlpatterns = [
    path('', include(router.urls)),
    path('path-chat/', PathChatView.as_view(), name='path-chat'),
    path('path-chat/end/', EndChatSessionView.as_view(), name='path-chat-end'),
    path("mood-checkin/", MoodCheckinView.as_view(), name="mood-checkin"),
    path("affirmation-generator/", AffirmationGeneratorView.as_view(), name="affirmation-generator"),
]
