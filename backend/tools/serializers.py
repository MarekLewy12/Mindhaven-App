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
        read_only_fields = ["user", "created_at", "ai_response"]
