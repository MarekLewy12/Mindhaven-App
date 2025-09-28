from django.urls import path
from .views import LogActivityView, MoodHistoryView

urlpatterns = [
    path('log/', LogActivityView.as_view(), name='analytics-log'),
    path('mood-history/', MoodHistoryView.as_view(), name='mood-history'),
]

