from rest_framework import viewsets, permissions
from .models import StressJournal, RelaxationTechnique, RelaxationExerciseHistory, ConfidenceBuilder
from .serializers import StressJournalSerializer, RelaxationTechniqueSerializer, RelaxationExerciseHistorySerializer, ConfidenceBuilderSerializer

class StressJournalViewSet(viewsets.ModelViewSet):
    serializer_class = StressJournalSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return StressJournal.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class RelaxationTechniqueViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = RelaxationTechniqueSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return RelaxationTechnique.objects.all().order_by('name')
    
class RelaxationExerciseHistoryViewSet(viewsets.ModelViewSet):
    serializer_class = RelaxationExerciseHistorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return RelaxationExerciseHistory.objects.filter(user=self.request.user).order_by('-completed_at')
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class ConfidenceBuilderViewSet(viewsets.ModelViewSet):
    serializer_class = ConfidenceBuilderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ConfidenceBuilder.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)