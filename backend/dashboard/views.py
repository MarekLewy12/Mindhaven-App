from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .serializers import DashboardSerializer
from users.models import UserProfile
from onboarding.models import UserPathSelection, GamificationUserAssignment
from gamification.models import UserExperience, UserStoryProgress

class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        user = request.user

        # Dane potrzebne do dashboardu
        data_context = {
            'user': user,
            'profile': UserProfile.objects.filter(user=user).first(),
            'path_selection': UserPathSelection.objects.filter(user=user).first(),
            'assignment': GamificationUserAssignment.objects.filter(user=user).first(),
            'experience': UserExperience.objects.filter(user=user).first(),
            'story_progress': UserStoryProgress.objects.filter(user=user).first(),
        }
        # Serializacja danych
        serializer = DashboardSerializer(instance=data_context, context={'request': request})

        # dane JSON dla Reacta
        return Response(serializer.data)