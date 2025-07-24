from rest_framework import serializers
from .models import StressJournal, RelaxationTechnique, RelaxationExerciseHistory, ConfidenceBuilder, InnerCriticReframer, PositivePerspective, GoodMomentsJournal

class StressJournalSerializer(serializers.ModelSerializer):
    class Meta:
        model = StressJournal
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']

class RelaxationTechniqueSerializer(serializers.ModelSerializer):
    class Meta:
        model = RelaxationTechnique
        fields = '__all__'
        read_only_fields = ['created_at']

class RelaxationExerciseHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = RelaxationExerciseHistory
        fields = '__all__'
        read_only_fields = ['user', 'completed_at', 'ai_technique', 'ai_recommendation']

class ConfidenceBuilderSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConfidenceBuilder
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at', 'ai_response']

class InnerCriticReframerSerializer(serializers.ModelSerializer):
    class Meta:
        model = InnerCriticReframer
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at', 'ai_response', 'ai_reframed_narrative']

class PositivePerspectiveSerializer(serializers.ModelSerializer):
    class Meta:
        model = PositivePerspective
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at', 'ai_response']

class GoodMomentsJournalSerializer(serializers.ModelSerializer):
    class Meta:
        model = GoodMomentsJournal
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at', 'ai_response']