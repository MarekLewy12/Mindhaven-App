from rest_framework import viewsets, permissions
from .models import StressJournal, RelaxationTechnique, RelaxationExerciseHistory, ConfidenceBuilder, InnerCriticReframer, PositivePerspective
from .serializers import StressJournalSerializer, RelaxationTechniqueSerializer, RelaxationExerciseHistorySerializer, ConfidenceBuilderSerializer, InnerCriticReframerSerializer, PositivePerspectiveSerializer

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

class InnerCriticReframerViewSet(viewsets.ModelViewSet):
    serializer_class = InnerCriticReframerSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return InnerCriticReframer.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class PositivePerspectiveViewSet(viewsets.ModelViewSet):
    serializer_class = PositivePerspectiveSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return PositivePerspective.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)