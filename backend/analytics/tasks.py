from datetime import timedelta
import logging

from celery import shared_task
from django.db.models import Count
from django.utils import timezone

from analytics.models import ResearchMetrics, UserActivity
from onboarding.models import GamificationUserAssignment, UserPathSelection
from tools.models import AIJournalEntry
from users.models import CustomUser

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

    # Pobranie aktywności użytkownika z ostatniego tygodnia i innych danych
    today = timezone.localdate()
    week_ago = today - timedelta(days=6)
    try:
        path = user.path_selection.path
    except UserPathSelection.DoesNotExist:
        logger.error(f"Użytkownik {user.email} nie ma przypisanej ścieżki.")
        return
    
    try:
        variant = user.gamification_assignment.variant
    except GamificationUserAssignment.DoesNotExist:
        logger.error(f"Użytkownik {user.email} nie ma przypisanego wariantu grywalizacji.")
        return

    # Pobranie obiektu aktywności użytkownika z ostatniego tygodnia
    user_activities = UserActivity.objects.filter(user=user, created_at__date__gte=week_ago)

    if not user_activities.exists():
        logger.info(f"Brak aktywności użytkownika {user.email} w ostatnim tygodniu.")
        return
    
    # days_active (liczba dni aktywnych)
    days_active = user_activities.values('created_at__date').distinct().count()
    logger.info(f"Liczba dni aktywnych dla użytkownika {user.email}: {days_active}")

    # total_sessions (liczba sesji aktywności)
    activity_times = list(user_activities.order_by('created_at').values_list('created_at', flat=True))

    if not activity_times:
        total_sessions = 0
    else:
        total_sessions = 1
        session_diff = timezone.timedelta(minutes=30)
        for i in range(1, len(activity_times)):
            if activity_times[i] - activity_times[i - 1] > session_diff:
                total_sessions += 1
    logger.info(f"Liczba sesji aktywności dla użytkownika {user.email}: {total_sessions}")

    journal_entries = AIJournalEntry.objects.filter(
        user=user,
        created_at__date__gte=week_ago,
    )

    total_entries = journal_entries.count()
    logger.info(f"Liczba wpisów w dziennikach dla użytkownika {user.email}: {total_entries}")

    # regularity_index (wskaźnik regularności)
    if days_active > 0:
        regularity_index = days_active / 7
    else:
        regularity_index = 0

    logger.info(f"Wskaźnik regularności dla użytkownika {user.email}: {regularity_index}")

    # engagement_depth (głębokość zaangażowania)
    if days_active > 0:
        engagement_depth = total_entries / days_active
    else:
        engagement_depth = 0

    logger.info(f"Głębokość zaangażowania dla użytkownika {user.email}: {engagement_depth}")

    def calculate_average(values):
        return sum(values) / len(values) if values else None

    # avg_stress_reduction
    navigator_entries = journal_entries.filter(
        tool_type=AIJournalEntry.ToolType.NAVIGATOR_SPOKOJU
    ).exclude(session_metadata__isnull=True)

    stress_reductions = []
    for entry in navigator_entries:
        metadata = entry.session_metadata or {}
        if not isinstance(metadata, dict):
            continue
        if 'stress_before' in metadata and 'stress_after' in metadata:
            stress_before = metadata.get('stress_before')
            stress_after = metadata.get('stress_after')
            if isinstance(stress_before, (int, float)) and isinstance(stress_after, (int, float)):
                stress_reductions.append(stress_before - stress_after)

    avg_stress_reduction = calculate_average(stress_reductions)
    logger.info(f"Średni spadek stresu dla użytkownika {user.email}: {avg_stress_reduction}")

    # avg_confidence_boost
    confidence_entries = journal_entries.filter(
        tool_type=AIJournalEntry.ToolType.TRENER_PEWNOSCI
    ).exclude(session_metadata__isnull=True)

    confidence_values = []
    for entry in confidence_entries:
        metadata = entry.session_metadata or {}
        if not isinstance(metadata, dict):
            continue
        confidence_boost = metadata.get('confidence_boost')
        if isinstance(confidence_boost, (int, float)):
            confidence_values.append(confidence_boost)

    avg_confidence_boost = calculate_average(confidence_values)
    logger.info(f"Średni wzrost pewności siebie dla użytkownika {user.email}: {avg_confidence_boost}")

    # avg_optimism_increase
    optimism_entries = journal_entries.filter(
        tool_type=AIJournalEntry.ToolType.KULTYWATOR_NADZIEI
    ).exclude(session_metadata__isnull=True)

    optimism_values = []
    for entry in optimism_entries:
        metadata = entry.session_metadata or {}
        if not isinstance(metadata, dict):
            continue
        optimism_level = metadata.get('optimism_level')
        if isinstance(optimism_level, (int, float)):
            optimism_values.append(optimism_level)

    avg_optimism_increase = calculate_average(optimism_values)
    logger.info(f"Średni wzrost optymizmu dla użytkownika {user.email}: {avg_optimism_increase}")

    # feature_usage
    usage_data = journal_entries.values('tool_type').annotate(
        count=Count('id')
    ).order_by()

    feature_usage = {choice[0]: 0 for choice in AIJournalEntry.ToolType.choices}
    for entry_usage in usage_data:
        feature_usage[entry_usage['tool_type']] = entry_usage['count']

    logger.info(f"Użycie funkcji dla użytkownika {user.email}: {feature_usage}")

    # Tworzenie lub aktualizacja ResearchMetrics
    ResearchMetrics.objects.update_or_create(
        user=user,
        path=path,
        variant=variant,
        period_end=today,
        defaults={
            'period_start': week_ago,
            'days_active': days_active,
            'total_sessions': total_sessions,
            'total_entries': total_entries,
            'regularity_index': regularity_index,
            'engagement_depth': engagement_depth,
            'avg_stress_reduction': avg_stress_reduction,
            'avg_confidence_boost': avg_confidence_boost,
            'avg_optimism_increase': avg_optimism_increase,
            'feature_usage': feature_usage
        }
    )

@shared_task(name="analytics.tasks.calculate_metrics_for_all_active_users")
def calculate_metrics_for_all_active_users():
    """
    Zadanie nadrzędne, które pobiera wszystkich aktywnych użytkowników
    i zleca dla każdego z nich indywidualne zadanie obliczania metryk.
    """
    logger.info("Rozpoczynam cykliczne zadanie obliczania metryk dla wszystkich użytkowników.")
    
    user_ids = CustomUser.objects.filter(is_active=True).values_list('id', flat=True)
    
    for user_id in user_ids:
        calculate_weekly_metrics_for_user.delay(user_id)
        
    logger.info(f"Zlecono zadania obliczenia metryk dla {len(user_ids)} użytkowników.")
