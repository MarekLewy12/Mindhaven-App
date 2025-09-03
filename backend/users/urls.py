from django.urls import path
from .views import RegisterView, UserProfileView, AvatarListView, MarkWelcomeAsSeenView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('profile/', UserProfileView.as_view(), name='user_profile'),
    path('avatars/', AvatarListView.as_view(), name='avatar-list'),
    path('profile/mark-welcome-seen/', MarkWelcomeAsSeenView.as_view(), name='mark-welcome-seen'),
]   
