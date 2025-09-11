from rest_framework import permissions, viewsets
from .models import AIJournalEntry
from .serializers import (
    AIJournalEntryCreateSerializer,
    AIJournalEntryDetailSerializer,
)
from .ai_services import get_ai_response
from gamification.services import process_activity
from analytics.services import log_user_activity
from analytics.models import ActivityType


class AIJournalEntryViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return AIJournalEntry.objects.filter(user=self.request.user).order_by('-created_at')

    def get_serializer_class(self):
        if getattr(self, 'action', None) == 'create':
            return AIJournalEntryCreateSerializer
        return AIJournalEntryDetailSerializer

    def perform_create(self, serializer):
        tool_type = serializer.validated_data.get('tool_type')
        user_input = serializer.validated_data.get('user_input')

        response_from_ai = get_ai_response(tool_type, user_input, self.request.user)
        instance = serializer.save(user=self.request.user, ai_response=response_from_ai)

        # Mapowanie tool_type -> action_type (grywalizacja)
        action_map = {
            'NAVIGATOR_SPOKOJU': 'AI_TOOL_NAVIGATOR_SPOKOJU',
            'TRANSFORMATOR_ZMARTWIEN': 'AI_TOOL_TRANSFORMATOR_ZMARTWIEN',
            'TRENER_PEWNOSCI': 'AI_TOOL_TRENER_PEWNOSCI',
            'SKARBIEC_DOWODOW': 'AI_TOOL_SKARBIEC_DOWODOW',
            'KULTYWATOR_NADZIEI': 'AI_TOOL_KULTYWATOR_NADZIEI',
            'GENERATOR_PERSPEKTYW': 'AI_TOOL_GENERATOR_PERSPEKTYW',
        }
        action_type = action_map.get(tool_type, 'AI_TOOL_GENERIC_ENTRY')

        xp_awarded = process_activity(
            user=self.request.user,
            action_type=action_type,
            instance=instance,
        )

        # Log analityczny
        log_user_activity(
            user=self.request.user,
            activity_type=ActivityType.AI_RESPONSE_GENERATED,
            activity_data={
                'tool_type': tool_type,
                'entry_id': instance.id,
                'session_id': str(instance.session_id),
            },
            xp_earned=xp_awarded,
        )
