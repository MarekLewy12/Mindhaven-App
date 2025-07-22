from rest_framework import viewsets, permissions

from .models import (ConfidenceBuilder, InnerCriticReframer,
                     PositivePerspective, RelaxationExerciseHistory,
                     RelaxationTechnique, StressJournal)
from .serializers import (ConfidenceBuilderSerializer,
                          InnerCriticReframerSerializer,
                          PositivePerspectiveSerializer,
                          RelaxationExerciseHistorySerializer,
                          RelaxationTechniqueSerializer,
                          StressJournalSerializer)

from gamification.services import check_and_award_badges, check_and_update_narrative_progress

class StressJournalViewSet(viewsets.ModelViewSet):
    serializer_class = StressJournalSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return StressJournal.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
        # Sprawdź i przyznaj odznaki po utworzeniu nowego wpisu w dzienniku stresu
        check_and_award_badges(self.request.user)
        # Sprawdź i zaktualizuj postęp narracji
        check_and_update_narrative_progress(self.request.user)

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
        # Sprawdź i przyznaj odznaki po ukończeniu ćwiczenia relaksacyjnego
        check_and_award_badges(self.request.user)
        # Sprawdź i zaktualizuj postęp narracji
        check_and_update_narrative_progress(self.request.user)

class ConfidenceBuilderViewSet(viewsets.ModelViewSet):
    serializer_class = ConfidenceBuilderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ConfidenceBuilder.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
        # Sprawdź i przyznaj odznaki po utworzeniu nowego ćwiczenia budowania pewności siebie
        check_and_award_badges(self.request.user)
        # Sprawdź i zaktualizuj postęp narracji
        check_and_update_narrative_progress(self.request.user)

class InnerCriticReframerViewSet(viewsets.ModelViewSet):
    serializer_class = InnerCriticReframerSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return InnerCriticReframer.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
        # Sprawdź i przyznaj odznaki po utworzeniu nowego przeprogramowania wewnętrznego krytyka
        check_and_award_badges(self.request.user)
        # Sprawdź i zaktualizuj postęp narracji
        check_and_update_narrative_progress(self.request.user)

class PositivePerspectiveViewSet(viewsets.ModelViewSet):
    serializer_class = PositivePerspectiveSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return PositivePerspective.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
        # Sprawdź i przyznaj odznaki po utworzeniu nowej pozytywnej perspektywy
        check_and_award_badges(self.request.user)
        # Sprawdź i zaktualizuj postęp narracji
        check_and_update_narrative_progress(self.request.user)