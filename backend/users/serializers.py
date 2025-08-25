from rest_framework import serializers
from .models import CustomUser, UserProfile
from gamification.services import process_activity, ACTION_REWARDS
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from analytics.services import log_user_activity
from analytics.models import ActivityType

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    study_consent = serializers.BooleanField(write_only=True)

    class Meta:
        model = CustomUser
        fields = ('email', 'username', 'password', 'study_consent')

    def create(self, validated_data):
        study_consent_data = validated_data.pop('study_consent', False)

        user = CustomUser.objects.create_user(
            email=validated_data['email'],
            username=validated_data['username'],
            password=validated_data['password']
        )

        UserProfile.objects.create(user=user, display_name=user.username, study_consent=study_consent_data) # Tworzenie profilu dla nowego użytkownika

        # Nagroda za rejestrację
        xp_awarded = process_activity(
            user=user,
            action_type='USER_REGISTRATION'
        )

        log_user_activity(user, ActivityType.USER_REGISTERED, xp_earned=xp_awarded)

        return user
    
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)

        # Sprawdź czy to pierwsze logowanie
        user = self.user
        if not user.first_login_rewarded:
            # Przyznaj XP za pierwsze logowanie
            xp_awarded = process_activity(user, 'FIRST_LOGIN')

            # Oznacz, że nagroda została przyznana
            user.first_login_rewarded = True
            self.user.save(update_fields=['first_login_rewarded'])

            log_user_activity(user, ActivityType.FIRST_LOGIN_REWARDED, xp_earned=xp_awarded)

            # info dla frontendu
            data['first_login_reward_xp'] = ACTION_REWARDS['FIRST_LOGIN']['base_xp']

        return data

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ('display_name', 'birth_year', 'selected_path', 'study_consent')
        read_only_fields = ['display_name', 'birth_year', 'study_consent']