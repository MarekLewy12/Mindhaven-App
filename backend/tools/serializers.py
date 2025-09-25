from rest_framework import serializers
from tools.models import AIJournalEntry, PathChatSession
from .models import AIMemoryFragment, GratitudeJournalEntry


class AIJournalEntryCreateSerializer(serializers.ModelSerializer):
    session_metadata = serializers.JSONField(required=False, allow_null=True)

    class Meta:
        model = AIJournalEntry
        fields = ["tool_type", "user_input", "session_metadata"]


class AIJournalEntryDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIJournalEntry
        fields = "__all__"
        read_only_fields = [
            "user",
            "session_id",
            "created_at",
            "diagnostic_summary",
            "cognitive_distortion_identified",
            "reframing_challenge_data",
            "intervention_toolkit",
            "conversation_history",
            "current_stage",
            "selected_perspective",
        ]


class AIMemoryFragmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIMemoryFragment
        fields = [
            'id', 'path_code', 'source_tool', 'memory_type', 'summary',
            'payload', 'importance', 'is_pinned', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class GratitudeJournalEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = GratitudeJournalEntry
        fields = '__all__'
        read_only_fields = ['id', 'user', 'ai_question', 'created_at', 'updated_at']


class PathChatSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PathChatSession
        fields = [
            'id',
            'path_code',
            'status',
            'created_at',
            'last_updated_at',
            'closed_at',
            'distillation_requested_at',
            'distilled_at',
        ]
        read_only_fields = fields


class EndChatSessionSerializer(serializers.Serializer):
    session_id = serializers.UUIDField()
    should_distill = serializers.BooleanField(default=False)

class SuccessVaultFragmentSerializer(serializers.ModelSerializer):
    is_favorite = serializers.BooleanField(source='is_pinned', read_only=True)
    source_tool = serializers.CharField(read_only=True)
    memory_type = serializers.CharField(read_only=True)
    created_at = serializers.DateTimeField(read_only=True)

    summary = serializers.CharField(min_length=1, max_length=280)

    class Meta:
        model = AIMemoryFragment
        fields = [
            'id',
            'summary',
            'source_tool',
            'memory_type',
            'is_favorite',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'source_tool',
            'memory_type',
            'created_at',
            'is_favorite',
        ]
