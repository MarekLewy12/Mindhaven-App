from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from datetime import datetime, timedelta
from django.utils import timezone

from .services import log_user_activity
from gamification.services import process_activity
from .models import ActivityType
from tools.models import AIJournalEntry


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
            result = process_activity(user=request.user, action_type='DASHBOARD_VISIT')
            xp_earned = result.get('xp_awarded', 0)
            streak = result.get('extra_data', {}).get('streak', 0)
            extra_data = {"streak": streak, "rewarded_xp": xp_earned}
        elif activity_type == ActivityType.AI_TOOL_SESSION_COMPLETED:
            actual_seconds = 0
            planned_seconds = None
            if isinstance(activity_data, dict):
                try:
                    actual_seconds = max(0, int(activity_data.get('actual_seconds') or 0))
                except (TypeError, ValueError):
                    actual_seconds = 0
                planned_seconds = activity_data.get('planned_seconds')

            result = process_activity(
                user=request.user,
                action_type='COMPLETE_RELAXATION',
                session_seconds=actual_seconds,
            )
            xp_earned = result.get('xp_awarded', 0)

            extra_data = {
                "actual_seconds": actual_seconds,
                "planned_seconds": planned_seconds,
                "reward_threshold_met": actual_seconds >= 60,
                "rewarded_xp": xp_earned,
            }
            extra_data.update(result.get('extra_data', {}))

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


class MoodHistoryView(APIView):
    """
    Endpoint zwracający historię nastrojów użytkownika z ostatniego miesiąca.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        # Ostatnie 30 dni
        thirty_days_ago = timezone.now() - timedelta(days=30)
        
        mood_entries = AIJournalEntry.objects.filter(
            user=request.user,
            tool_type=AIJournalEntry.ToolType.MOOD_COMPASS,
            created_at__gte=thirty_days_ago
        ).order_by('created_at')
        
        # JSON
        mood_history = []
        for entry in mood_entries:
            # nastrój z session_metadata
            mood = None
            if entry.session_metadata and isinstance(entry.session_metadata, dict):
                mood = entry.session_metadata.get('mood')
            
            if mood:
                mood_history.append({
                    "date": entry.created_at.date().isoformat(),  # Format YYYY-MM-DD
                    "mood": mood
                })
        
        return Response(mood_history, status=status.HTTP_200_OK)
