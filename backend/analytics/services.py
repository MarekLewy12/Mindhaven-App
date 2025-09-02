from django.utils import timezone
from datetime import timedelta

from .models import UserActivity, ActivityType
from onboarding.models import UserPathSelection, GamificationUserAssignment, VariantType
from gamification.services import add_experience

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


def compute_dashboard_streak_and_reward(user):
    """
    Oblicza streak dzienny dla wizyt na dashboardzie i wylicza nagrodę XP.
    Zasady:
    - Jedna nagroda dziennie.
    - Jeśli poprzednia wizyta była wczoraj -> streak + 1, inaczej streak = 1.
    - XP = min(5 * streak, 50)
    - XP przyznawane tylko dla wariantu POINTS_AND_LEVELS.

    Zwraca tuple (streak, xp_awarded).
    """
    today = timezone.localdate()

    # Czy już dziś logowano wizytę? Jeśli tak, nie przyznaj ponownie XP
    today_visit = (
        UserActivity.objects
        .filter(user=user, activity_type=ActivityType.DASHBOARD_VISIT, created_at__date=today)
        .order_by('created_at')
        .first()
    )

    if today_visit:
        # Spróbuj odczytać streak z dzisiejszego pierwszego wpisu; jeśli brak, wylicz minimalnie 1
        data = today_visit.activity_data or {}
        streak = int(data.get('streak') or 1)
        return streak, 0

    # Odczytaj ostatnią wizytę wcześniej
    last_visit = (
        UserActivity.objects
        .filter(user=user, activity_type=ActivityType.DASHBOARD_VISIT)
        .order_by('-created_at')
        .first()
    )

    yesterday = today - timedelta(days=1)
    if last_visit and last_visit.created_at.date() == yesterday:
        last_streak = 1
        try:
            last_streak = int((last_visit.activity_data or {}).get('streak') or 1)
        except Exception:
            last_streak = 1
        streak = last_streak + 1
    else:
        streak = 1

    # Wylicz XP wg reguły 5*streak z limitem 50 i przyznaj tylko dla wariantu punktowego
    xp_awarded = min(5 * streak, 50)

    try:
        assignment = user.gamification_assignment
        if assignment.variant.variant_type != VariantType.POINTS_AND_LEVELS:
            # Brak przyznawania XP dla innych wariantów
            xp_awarded = 0
        else:
            if xp_awarded > 0:
                add_experience(user, xp_awarded)
    except GamificationUserAssignment.DoesNotExist:
        # Brak przypisanego wariantu -> nie przyznajemy XP
        xp_awarded = 0

    return streak, xp_awarded
