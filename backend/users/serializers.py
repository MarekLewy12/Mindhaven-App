from rest_framework import serializers
from .models import CustomUser
from gamification.services import process_activity

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = CustomUser
        fields = ('email', 'username', 'password')

    def create(self, validated_data):
        user = CustomUser.objects.create_user(
            email=validated_data['email'],
            username=validated_data['username'],
            password=validated_data['password']
        )

        # Nagroda za rejestrację
        process_activity(
            user=user,
            action_type='USER_REGISTRATION'
        )

        return user