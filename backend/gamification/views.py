from rest_framework import viewsets, permissions
from .models import ExperienceLevel, UserExperience
from .serializers import ExperienceLevelSerializer, UserExperienceSerializer, AddExperienceSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from .services import add_experience

class ExperienceLevelViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ExperienceLevel.objects.all().order_by('level_number')
    serializer_class = ExperienceLevelSerializer
    permission_classes = [permissions.AllowAny]

class UserExperienceViewSet(viewsets.ModelViewSet):
    serializer_class = UserExperienceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserExperience.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class AddExperienceView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = AddExperienceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        xp = serializer.validated_data['xp']
        user_experience = add_experience(request.user, xp)
        if user_experience:
            return Response(UserExperienceSerializer(user_experience).data, status=200)
        return Response({"detail": "Invalid experience points."}, status=400)
