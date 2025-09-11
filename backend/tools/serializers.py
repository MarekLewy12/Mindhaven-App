from rest_framework import serializers
from tools.models import AIJournalEntry


class AIJournalEntryCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIJournalEntry
        fields = ["tool_type", "user_input"]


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
