from rest_framework import status
from rest_framework.generics import CreateAPIView, ListAPIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from .serializers import PathSelectSerializer, PathStatusSerializer, PathListSerializer
from .models import Path
from users.models import UserProfile
from analytics.services import log_user_activity
from analytics.models import ActivityType

class PathSelectView(CreateAPIView):
    serializer_class = PathSelectSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        selection = serializer.save()

        # panel powitalny zawsze widoczny po wybraniu ścieżki
        profile, _ = UserProfile.objects.get_or_create(
            user=request.user,
            defaults={"display_name": request.user.username or request.user.email},
        )
        if profile.has_seen_welcome_panel:
            profile.has_seen_welcome_panel = False
            profile.save(update_fields=["has_seen_welcome_panel"])

        headers = self.get_success_headers(serializer.data)

        log_user_activity(
            user=request.user,
            activity_type=ActivityType.ONBOARDING_COMPLETE,
            activity_data={'path_code_name': selection.path.code_name}
        )

        return Response(
            {
                "onboarding_completed": True,
                "next_route": "/welcome-panel",
                "selected_path_code": selection.path.code_name,
            },
            status=status.HTTP_200_OK,
            headers=headers,
        )

class PathStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = PathStatusSerializer.build_from_user(request.user)
        return Response(serializer.data)


class PathListView(ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PathListSerializer
    pagination_class = None
    queryset = Path.objects.order_by('presentation__display_order', 'id')
