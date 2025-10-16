from rest_framework import serializers
from django.templatetags.static import static

from .models import CustomUser, UserProfile
from onboarding.models import GamificationUserAssignment, UserPathSelection
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from gamification.services import ACTION_REWARDS, process_activity
from analytics.models import ActivityType
from analytics.services import log_user_activity

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    study_consent = serializers.BooleanField(write_only=True)
    avatar_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    display_name = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = CustomUser
        fields = ('email', 'username', 'password', 'study_consent', 'avatar_id', 'display_name')

    def create(self, validated_data):
        study_consent_data = validated_data.pop('study_consent', False)
        avatar_id = validated_data.pop('avatar_id', None)
        display_name = validated_data.pop('display_name', '').strip()

        user = CustomUser.objects.create_user(
            email=validated_data['email'],
            username=validated_data['username'],
            password=validated_data['password']
        )

        profile = UserProfile.objects.create(
            user=user,
            display_name=display_name or user.username,
            study_consent=study_consent_data,
        )  # Tworzenie profilu dla nowego użytkownika

        if avatar_id:
            profile.avatar_url = static(f"avatars/avatar_{avatar_id}.png")
            profile.save(update_fields=["avatar_url"])

        xp_result = process_activity(
            user=user,
            action_type='USER_REGISTRATION'
        )
        xp_awarded = xp_result.get('xp_awarded', 0)

        log_user_activity(user, ActivityType.USER_REGISTERED, xp_earned=xp_awarded)

        return user
    
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)

        user = self.user
        if not user.first_login_rewarded:
            xp_result = process_activity(user, 'FIRST_LOGIN')
            xp_awarded = xp_result.get('xp_awarded', 0)
            user.first_login_rewarded = True
            user.save(update_fields=['first_login_rewarded'])
            log_user_activity(user, ActivityType.FIRST_LOGIN_REWARDED, xp_earned=xp_awarded)
            data['first_login_reward_xp'] = ACTION_REWARDS['FIRST_LOGIN']['base_xp']

        return data

class UserProfileSerializer(serializers.ModelSerializer):
    variant_type = serializers.SerializerMethodField()
    path_code_name = serializers.SerializerMethodField()
    avatar_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    class Meta:
        model = UserProfile
        fields = (
            'display_name',
            'birth_year',
            'study_consent',
            'ai_model_preference',
            'has_seen_welcome_panel',
            'path_code_name',
            'variant_type',
            'avatar_url',
            'avatar_id',
        )
        read_only_fields = ['display_name', 'birth_year', 'study_consent', 'ai_model_preference']

    def get_variant_type(self, obj):
        try:
            return obj.user.gamification_assignment.variant.variant_type
        except GamificationUserAssignment.DoesNotExist:
            return None

    def get_path_code_name(self, obj):
        try:
            return obj.user.path_selection.path.code_name
        except UserPathSelection.DoesNotExist:
            return None
    
    def update(self, instance, validated_data):
        if 'avatar_id' in validated_data:
            avatar_id = validated_data.pop('avatar_id')
            if avatar_id:
                instance.avatar_url = static(f"avatars/avatar_{avatar_id}.png")
            else:
                instance.avatar_url = None

        return super().update(instance, validated_data)
