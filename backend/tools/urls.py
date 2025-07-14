from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import StressJournalViewSet

router = DefaultRouter()
router.register(r'stressjournal', StressJournalViewSet, basename='stressjournal')

urlpatterns = [
    path('', include(router.urls)),
]