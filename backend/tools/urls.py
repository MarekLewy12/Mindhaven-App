from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import StressJournalViewSet, RelaxationTechniqueViewSet, RelaxationExerciseHistoryViewSet

router = DefaultRouter()
router.register(r'stressjournal', StressJournalViewSet, basename='stressjournal')
router.register(r'relaxationtechnique', RelaxationTechniqueViewSet, basename='relaxationtechnique')
router.register(r'relaxationexercisehistory', RelaxationExerciseHistoryViewSet, basename='relaxationexercisehistory')

urlpatterns = [
    path('', include(router.urls)),
]