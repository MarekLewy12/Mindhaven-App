from django.urls import path
from .views import PathSelectView, PathStatusView

urlpatterns = [
    path("select-path/", PathSelectView.as_view(), name="select-path"),
    path("status/", PathStatusView.as_view(), name="onboarding-status"),
]
