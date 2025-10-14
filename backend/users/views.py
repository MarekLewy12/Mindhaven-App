from rest_framework import generics, permissions
from rest_framework import status
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.views import APIView
from django.utils import timezone
from .serializers import RegisterSerializer, CustomTokenObtainPairSerializer, UserProfileSerializer, PasswordResetRequestSerializer, PasswordResetConfirmSerializer
from gamification.services import process_activity
from .models import CustomUser, UserProfile
from rest_framework.permissions import AllowAny
from django.templatetags.static import static

# Password reset imports
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.contrib.auth import get_user_model
from notifications.tasks import send_password_reset_email_task



class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = []

class CustomTokenObtainPairView(TokenObtainPairView):
    """
    Niestandardowy widok logowania, który przyznaje XP za pierwsze logowanie, zabezpieczony serializerem
    """
    serializer_class = CustomTokenObtainPairSerializer

class UserProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile = UserProfile.objects.get(user=request.user)
        serializer = UserProfileSerializer(profile)
        return Response(serializer.data)

    def patch(self, request):
        profile = request.user.profile
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny


class AvatarListView(APIView):
    """
    Publiczny endpoint zwracający listę predefiniowanych awatarów.
    """
    permission_classes = [AllowAny]

    def get(self, request, *args, **kwargs):
        avatars_config = [
            {"id": 1, "filename": "avatar_1.png", "label": "Chmurka"},
            {"id": 2, "filename": "avatar_2.png", "label": "Miś"},
            {"id": 3, "filename": "avatar_3.png", "label": "Kotek"},
            {"id": 4, "filename": "avatar_4.png", "label": "Piesek"},
            {"id": 5, "filename": "avatar_5.png", "label": "Królik"},
        ]

        response_data = []
        for avatar in avatars_config:
            url_path = static(f"avatars/{avatar['filename']}")
            response_data.append({
                "id": avatar["id"],
                "url": request.build_absolute_uri(url_path),
                "label": avatar["label"]
            })

        return Response(response_data)


User = get_user_model()

class PasswordResetRequestView(generics.GenericAPIView):
    permission_classes = [AllowAny]
    serializer_class = PasswordResetRequestSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(status=status.HTTP_204_NO_CONTENT)
            
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)

        # Zlecenie wysyłki e-maila jako zadanie Celery
        send_password_reset_email_task.delay(user.pk, uid, token)

        return Response(status=status.HTTP_204_NO_CONTENT)

class PasswordResetConfirmView(generics.GenericAPIView):
    permission_classes = [AllowAny]
    serializer_class = PasswordResetConfirmSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            uid = force_str(urlsafe_base64_decode(data['uid']))
            user = User.objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            user = None

        if user is not None and default_token_generator.check_token(user, data['token']):
            user.set_password(data['new_password1'])
            user.save()
            return Response(status=status.HTTP_204_NO_CONTENT)
        
        return Response({'detail': 'Nieprawidłowy lub wygasły link resetujący.'},
                        status=status.HTTP_400_BAD_REQUEST)