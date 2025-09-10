from rest_framework import permissions, viewsets

from gamification.services import process_activity
from .models import (ConfidenceBuilder, InnerCriticReframer,
                     PositivePerspective, RelaxationExerciseHistory,
                     RelaxationTechnique, StressJournal, GoodMomentsJournal)
from .serializers import (ConfidenceBuilderSerializer,
                          InnerCriticReframerSerializer,
                          PositivePerspectiveSerializer,
                          RelaxationExerciseHistorySerializer,
                          RelaxationTechniqueSerializer,
                          StressJournalSerializer,
                          GoodMomentsJournalSerializer)
from .tasks import generate_ai_response_task
from analytics.services import log_user_activity
from analytics.models import ActivityType

class StressJournalViewSet(viewsets.ModelViewSet):
    serializer_class = StressJournalSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return StressJournal.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        instance = serializer.save(user=self.request.user)
        
        if instance.ai_enabled:
            generate_ai_response_task.delay('StressJournal', instance.id)
        
        xp_awarded = process_activity(
            user=self.request.user,
            action_type='ADD_STRESS_JOURNAL',
            instance=instance
        )

        log_user_activity(
            user=self.request.user,
            activity_type=ActivityType.STRESS_JOURNAL_ENTRY,
            activity_data={'journal_entry_id': instance.id},
            xp_earned=xp_awarded
        )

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
        instance = serializer.save(user=self.request.user)

        xp_awarded = process_activity(user=self.request.user, action_type='COMPLETE_RELAXATION', instance=instance)

        log_user_activity(
            user=self.request.user,
            activity_type=ActivityType.RELAXATION_COMPLETED,
            activity_data={'exercise_id': instance.id},
            xp_earned=xp_awarded
        )

class ConfidenceBuilderViewSet(viewsets.ModelViewSet):
    serializer_class = ConfidenceBuilderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ConfidenceBuilder.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        instance = serializer.save(user=self.request.user)

        if instance.ai_enabled:
            generate_ai_response_task.delay('ConfidenceBuilder', instance.id)

        xp_awarded = process_activity(
            user=self.request.user,
            action_type='ADD_CONFIDENCE_BUILDER',
            instance=instance
        )

        log_user_activity(
            user=self.request.user,
            activity_type=ActivityType.CONFIDENCE_BUILDER_ENTRY,
            activity_data={'journal_entry_id': instance.id},
            xp_earned=xp_awarded
        )

class InnerCriticReframerViewSet(viewsets.ModelViewSet):
    serializer_class = InnerCriticReframerSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return InnerCriticReframer.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        instance = serializer.save(user=self.request.user)

        if instance.ai_enabled:
            generate_ai_response_task.delay('InnerCriticReframer', instance.id)

        xp_awarded = process_activity(user=self.request.user, action_type='ADD_INNER_CRITIC_REFRAMER', instance=instance)

        log_user_activity(
            user=self.request.user,
            activity_type=ActivityType.INNER_CRITIC_REFRAMER_ENTRY,
            activity_data={'journal_entry_id': instance.id},
            xp_earned=xp_awarded
        )

class PositivePerspectiveViewSet(viewsets.ModelViewSet):
    serializer_class = PositivePerspectiveSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return PositivePerspective.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        instance = serializer.save(user=self.request.user)

        if instance.ai_enabled:
            generate_ai_response_task.delay('PositivePerspective', instance.id)

        xp_awarded = process_activity(user=self.request.user, action_type='ADD_POSITIVE_PERSPECTIVE', instance=instance)

        log_user_activity(
            user=self.request.user,
            activity_type=ActivityType.POSITIVE_PERSPECTIVE_ENTRY,
            activity_data={'journal_entry_id': instance.id},
            xp_earned=xp_awarded
        )

class GoodMomentsJournalViewSet(viewsets.ModelViewSet):
    serializer_class = GoodMomentsJournalSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return GoodMomentsJournal.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        instance = serializer.save(user=self.request.user)

        if instance.ai_enabled:
            generate_ai_response_task.delay('GoodMomentsJournal', instance.id)

        xp_awarded = process_activity(user=self.request.user, action_type='ADD_GOOD_MOMENTS_JOURNAL', instance=instance)

        log_user_activity(
            user=self.request.user,
            activity_type=ActivityType.GOOD_MOMENT_ADDED,
            activity_data={'journal_entry_id': instance.id},
            xp_earned=xp_awarded
        )
