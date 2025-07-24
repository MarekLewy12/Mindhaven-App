from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import StressJournalViewSet, RelaxationTechniqueViewSet, RelaxationExerciseHistoryViewSet, ConfidenceBuilderViewSet, InnerCriticReframerViewSet, PositivePerspectiveViewSet, GoodMomentsJournalViewSet

router = DefaultRouter()
router.register(r'stressjournal', StressJournalViewSet, basename='stressjournal')
router.register(r'relaxationtechnique', RelaxationTechniqueViewSet, basename='relaxationtechnique')
router.register(r'relaxationexercisehistory', RelaxationExerciseHistoryViewSet, basename='relaxationexercisehistory')
router.register(r'confidencebuilder', ConfidenceBuilderViewSet, basename='confidencebuilder')
router.register(r'innercriticreframer', InnerCriticReframerViewSet, basename='innercriticreframer')
router.register(r'positiveperspective', PositivePerspectiveViewSet, basename='positiveperspective')
router.register(r'goodmomentsjournal', GoodMomentsJournalViewSet, basename='goodmomentsjournal')


urlpatterns = [
    path('', include(router.urls)),
]