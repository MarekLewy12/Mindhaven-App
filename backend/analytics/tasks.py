from datetime import timedelta
from django.utils import timezone
from celery import shared_task
import logging
from users.models import CustomUser
from analytics.models import UserActivity, ResearchMetrics, ActivityType
from django.db.models import Avg, F, Count
from onboarding.models import UserPathSelection, GamificationUserAssignment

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

    # total_entries (liczba wpisów w dziennikach)
    entry_activity_types = [
        ActivityType.STRESS_JOURNAL_ENTRY,
        ActivityType.CONFIDENCE_BUILDER_ENTRY,
        ActivityType.INNER_CRITIC_REFRAMER_ENTRY,
        ActivityType.POSITIVE_PERSPECTIVE_ENTRY,
        ActivityType.GOOD_MOMENT_ADDED,
    ]
    
    total_entries = user_activities.filter(activity_type__in=entry_activity_types).count()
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

    # avg_stress_reduction 
    stress_reduction_data = RelaxationExerciseHistory.objects.filter(
        user=user,
        completed_at__date__gte=week_ago
    ).aggregate(
        avg_reduction=Avg(F('stress_before') - F('stress_after'))
    )

    avg_stress_reduction = stress_reduction_data['avg_reduction']

    logger.info(f"Średni spadek stresu dla użytkownika {user.email}: {avg_stress_reduction}")

    # avg_confidence_boost
    confidence_data = ConfidenceBuilder.objects.filter(
        user=user,
        created_at__date__gte=week_ago
    ).aggregate(
        avg_boost=Avg('confidence_boost')
    )

    avg_confidence_boost = confidence_data['avg_boost']

    logger.info(f"Średni wzrost pewności siebie dla użytkownika {user.email}: {avg_confidence_boost}")

    # avg_optimism_increase
    optimism_data = PositivePerspective.objects.filter(
        user=user,
        created_at__date__gte=week_ago
    ).aggregate(
        avg_increase=Avg('optimism_level')
    )

    avg_optimism_increase = optimism_data['avg_increase']

    logger.info(f"Średni wzrost optymizmu dla użytkownika {user.email}: {avg_optimism_increase}")

    # feature_usage
    feature_activity_types = [
        ActivityType.STRESS_JOURNAL_ENTRY,
        ActivityType.CONFIDENCE_BUILDER_ENTRY,
        ActivityType.INNER_CRITIC_REFRAMER_ENTRY,
        ActivityType.POSITIVE_PERSPECTIVE_ENTRY,
        ActivityType.GOOD_MOMENT_ADDED,
        ActivityType.RELAXATION_COMPLETED
    ]

    usage_data = user_activities.filter(
        activity_type__in=feature_activity_types
    ).values('activity_type').annotate(
        count=Count('id')
    ).order_by()

    feature_usage = {ft: 0 for ft in feature_activity_types}
    usage_from_db = {activity['activity_type']: activity['count'] for activity in usage_data}

    feature_usage.update(usage_from_db)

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