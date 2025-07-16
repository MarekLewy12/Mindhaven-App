from rest_framework import serializers
from .models import StressJournal, RelaxationTechnique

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