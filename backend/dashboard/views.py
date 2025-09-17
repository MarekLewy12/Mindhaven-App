from django.contrib.auth import get_user_model
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from analytics.models import UserActivity, ActivityType
from .serializers import DashboardSerializer

User = get_user_model()

class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        prefetched_user = (
            User.objects.select_related(
                'profile',
                'path_selection__path',
                'gamification_assignment__variant',
                'experience__current_level',
                'story_progress__current_chapter',
            )
            .filter(pk=request.user.pk)
            .first()
        )

        user = prefetched_user or request.user

        last_dashboard_activity = UserActivity.objects.filter(
            user=user,
            activity_type=ActivityType.DASHBOARD_VISIT,
        ).only('id', 'activity_data', 'created_at').first()

        # Dane potrzebne do dashboardu
        data_context = {
            'user': user,
            'profile': getattr(user, 'profile', None),
            'path_selection': getattr(user, 'path_selection', None),
            'assignment': getattr(user, 'gamification_assignment', None),
            'experience': getattr(user, 'experience', None),
            'story_progress': getattr(user, 'story_progress', None),
            'last_dashboard_activity': last_dashboard_activity,
        }
        # Serializacja danych
        serializer = DashboardSerializer(instance=data_context, context={'request': request})

        # dane JSON dla Reacta
        return Response(serializer.data)
