from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ExperienceLevelViewSet, 
    UserExperienceViewSet,
    AddExperienceView, 
    AchievementBadgeViewSet, 
    UserBadgeViewSet, 
    NarrativeStatusView
)

router = DefaultRouter()
router.register(r'levels', ExperienceLevelViewSet, basename='experiencelevel')
router.register(r'user-experience', UserExperienceViewSet, basename='userexperience')
router.register(r'badges', AchievementBadgeViewSet, basename='achievementbadge')
router.register(r'user-badges', UserBadgeViewSet, basename='userbadge')


urlpatterns = [
    path('', include(router.urls)),
    path('add-experience/', AddExperienceView.as_view(), name='add-experience'),
    
    path('narrative/status/', NarrativeStatusView.as_view(), name='narrative-status'),
]