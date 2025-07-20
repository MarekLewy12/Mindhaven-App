from rest_framework import viewsets, permissions
from .models import ExperienceLevel
from .serializers import ExperienceLevelSerializer

class ExperienceLevelViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ExperienceLevel.objects.all().order_by('level_number')
    serializer_class = ExperienceLevelSerializer
    permission_classes = [permissions.AllowAny]
