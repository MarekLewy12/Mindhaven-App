from rest_framework import generics
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from django.utils import timezone
from .serializers import RegisterSerializer, CustomTokenObtainPairSerializer
from gamification.services import process_activity

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = []

class CustomTokenObtainPairView(TokenObtainPairView):
    """
    Niestandardowy widok logowania, który przyznaje XP za pierwsze logowanie, zabezpieczony serializerem
    """
    serializer_class = CustomTokenObtainPairSerializer