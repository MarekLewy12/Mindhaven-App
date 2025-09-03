from rest_framework import generics, permissions
from rest_framework import status
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.views import APIView
from django.utils import timezone
from .serializers import RegisterSerializer, CustomTokenObtainPairSerializer, UserProfileSerializer
from gamification.services import process_activity
from .models import CustomUser, UserProfile
from rest_framework.permissions import AllowAny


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
        profile = UserProfile.objects.get(user=request.user)
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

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
            static_path = f"static/avatars/{avatar['filename']}"
            response_data.append({
                "id": avatar["id"],
                "url": request.build_absolute_uri(f'/{static_path}'),
                "label": avatar["label"]
            })

        return Response(response_data)

class MarkWelcomeAsSeenView(APIView):
    """
    Oznacza panel powitalny jako zobaczony przez zalogowanego użytkownika.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        profile = request.user.profile 

        if not profile.has_seen_welcome_panel:
            profile.has_seen_welcome_panel = True
            profile.save(update_fields=['has_seen_welcome_panel'])
            
            return Response({
                "status": "success", 
                "message": "Panel powitalny został oznaczony jako zobaczony."
            }, status=status.HTTP_200_OK)

        return Response({
            "status": "success", 
            "message": "Panel powitalny był już wcześniej oznaczony jako zobaczony."
        }, status=status.HTTP_200_OK)
