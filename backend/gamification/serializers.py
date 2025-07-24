from rest_framework import serializers
from .models import ExperienceLevel, UserExperience, AchievementBadge, UserBadge, UserStoryProgress, StoryChapter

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

class AchievementBadgeSerializer(serializers.ModelSerializer):
    rarity_display = serializers.CharField(source='get_rarity_display', read_only=True)

    class Meta:
        model = AchievementBadge
        fields = ['id', 'code_name', 'display_name', 'description', 'rarity', 'rarity_display', 'icon_url', 'criteria', 'created_at']

class UserBadgeSerializer(serializers.ModelSerializer):
    badge = AchievementBadgeSerializer(read_only=True)

    class Meta:
        model = UserBadge
        fields = ['id', 'user', 'badge', 'earned_at', 'progress_data']
        read_only_fields = ('user', 'earned_at')

class StoryChapterSerializer(serializers.ModelSerializer):
    class Meta:
        model = StoryChapter
        fields = ['chapter_number', 'title', 'description']

class UserStoryProgressSerializer(serializers.ModelSerializer):
    current_chapter = StoryChapterSerializer(read_only=True)

    class Meta:
        model = UserStoryProgress
        fields = ['current_chapter', 'progress_in_chapter', 'updated_at']