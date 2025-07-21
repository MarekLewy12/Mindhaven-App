from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ExperienceLevelViewSet, AddExperienceView

router = DefaultRouter()
router.register(r'levels', ExperienceLevelViewSet, basename='experiencelevel')

urlpatterns = [
    path('', include(router.urls)),
    path('add-experience/', AddExperienceView.as_view(), name='add-experience'),
]
