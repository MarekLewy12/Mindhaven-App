from django.utils import timezone
from datetime import timedelta

from .models import UserActivity, ActivityType
from onboarding.models import UserPathSelection, GamificationUserAssignment, VariantType

def log_user_activity(user, activity_type, activity_data=None, xp_earned=0):
    """
    Tworzy wpis w logu aktywności użytkownika (tabela UserActivity).
    """
    path = None
    variant = None

    try:
        path = user.path_selection.path
    except UserPathSelection.DoesNotExist:
        pass

    try:
        variant = user.gamification_assignment.variant
    except GamificationUserAssignment.DoesNotExist:
        pass

    UserActivity.objects.create(
        user=user,
        activity_type=activity_type,
        activity_data=activity_data,
        xp_earned=xp_earned,
        path=path,
        variant=variant
    )
    print(f"Zalogowano aktywność: {user.email} - {activity_type}")
