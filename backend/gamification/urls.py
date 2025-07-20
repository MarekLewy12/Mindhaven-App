from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ExperienceLevelViewSet

router = DefaultRouter()
router.register(r'levels', ExperienceLevelViewSet, basename='experiencelevel')

urlpatterns = [
    path('', include(router.urls)),
]
