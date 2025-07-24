from rest_framework import generics
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from django.utils import timezone
from .serializers import RegisterSerializer
from gamification.services import process_activity

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = []

class CustomTokenObtainPairView(TokenObtainPairView):
    """
    Niestandardowy widok logowania, który przyznaje XP za pierwsze logowanie
    """
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        
        if response.status_code == 200:
            # Pobierz użytkownika z emaila w request
            email = request.data.get('email')
            if email:
                try:
                    from django.contrib.auth import get_user_model
                    User = get_user_model()
                    user = User.objects.get(email=email)
                    
                    # Sprawdź czy to pierwsze logowanie i czy nagroda nie została już przyznana
                    if not user.first_login_rewarded:
                        # Przyzną XP za pierwsze logowanie
                        process_activity(user, 'FIRST_LOGIN')
                        
                        # Oznacz, że nagroda została przyznana
                        user.first_login_rewarded = True
                        user.save()
                        
                except User.DoesNotExist:
                    pass
        
        return response
