from datetime import timezone
from celery import shared_task
import logging
from users.models import CustomUser
from analytics.models import UserActivity, ResearchMetrics

logger = logging.getLogger(__name__)

@shared_task(bind=True, max_retries=3, default_retry_delay=300)
def calculate_weekly_metrics_for_user(self, user_id):
    """
    Asynchroniczne zadanie do obliczania tygodniowych metryk dla użytkownika.
    """
    # Pobranie użytkownika
    try:
        user = CustomUser.objects.get(pk=user_id)
    except CustomUser.DoesNotExist:
        logger.error(f"Użytkownik o ID {user_id} nie istnieje.")
        return
    logger.info(f"Rozpoczynam obliczanie tygodniowych metryk dla użytkownika: {user.email}")

    # Pobranie aktywności użytkownika z ostatniego tygodnia
    one_week_ago = timezone.now() - timezone.timedelta(days=7)
    user_activities = UserActivity.objects.filter(user=user, created_at__gte=one_week_ago)

    if not user_activities.exists():
        logger.info(f"Brak aktywności użytkownika {user.email} w ostatnim tygodniu.")
        return
    
    # TODO: Obliczenie metryk
    