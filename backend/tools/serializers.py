from rest_framework import serializers
from tools.models import AIJournalEntry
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
