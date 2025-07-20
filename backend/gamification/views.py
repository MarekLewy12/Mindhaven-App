from rest_framework import viewsets, permissions
from .models import ExperienceLevel, UserExperience
from .serializers import ExperienceLevelSerializer, UserExperienceSerializer

class ExperienceLevelViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ExperienceLevel.objects.all().order_by('level_number')
    serializer_class = ExperienceLevelSerializer
    permission_classes = [permissions.AllowAny]

class UserExperienceViewSet(viewsets.ModelViewSet):
    serializer_class = UserExperienceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserExperience.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

