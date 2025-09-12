from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .services import log_user_activity
from gamification.services import compute_dashboard_streak_and_reward
from gamification.services import process_activity
from .models import ActivityType


class LogActivityView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        activity_type = request.data.get("activity_type")
        activity_data = request.data.get("activity_data")

        if not activity_type:
            return Response({"detail": "activity_type is required"}, status=status.HTTP_400_BAD_REQUEST)

        # Walidacja typu aktywności
        try:
            # Normalizuj do wartości typu TextChoices
            if activity_type not in ActivityType.values:
                return Response({"detail": "invalid activity_type"}, status=status.HTTP_400_BAD_REQUEST)
        except Exception:
            # Bezpieczne obejście w razie różnic wersji Django
            valid_values = [choice.value for choice in ActivityType]
            if activity_type not in valid_values:
                return Response({"detail": "invalid activity_type"}, status=status.HTTP_400_BAD_REQUEST)

        xp_earned = 0
        extra_data = {}

        if activity_type == ActivityType.DASHBOARD_VISIT:
            streak, xp_earned = compute_dashboard_streak_and_reward(request.user)
            extra_data = {"streak": streak, "rewarded_xp": xp_earned}
        elif activity_type == ActivityType.RELAXATION_COMPLETED:
            # Nagroda za ukończoną sesję relaksacyjną (np. detoks w Oazie Spokoju)
            # Przyznanie XP zgodnie z konfiguracją 'COMPLETE_RELAXATION'
            try:
                xp_earned = process_activity(user=request.user, action_type='COMPLETE_RELAXATION') or 0
            except Exception:
                xp_earned = 0

        payload = {}
        if isinstance(activity_data, dict):
            payload.update(activity_data)
        payload.update(extra_data)

        log_user_activity(
            user=request.user,
            activity_type=activity_type,
            activity_data=payload or None,
            xp_earned=xp_earned,
        )

        return Response({"status": "ok", "xp_earned": xp_earned}, status=status.HTTP_201_CREATED)
