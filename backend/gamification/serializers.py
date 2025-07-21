from rest_framework import serializers
from .models import ExperienceLevel, UserExperience

class ExperienceLevelSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExperienceLevel
        fields = '__all__'

class UserExperienceSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserExperience
        fields = '__all__'
        read_only_fields = ('user', 'last_xp_gained', 'updated_at')

class AddExperienceSerializer(serializers.Serializer):
    xp = serializers.IntegerField(min_value=1)