from django.urls import path
from .views import LogActivityView

urlpatterns = [
    path('log/', LogActivityView.as_view(), name='analytics-log'),
]

