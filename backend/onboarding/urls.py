from django.urls import path
from .views import PathSelectView, PathStatusView, PathListView

urlpatterns = [
    path("select-path/", PathSelectView.as_view(), name="select-path"),
    path("status/", PathStatusView.as_view(), name="onboarding-status"),
    path("paths/", PathListView.as_view(), name="onboarding-paths"),
]
