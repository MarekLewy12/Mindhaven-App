from django.utils import timezone

from tools.models import ConfidenceBuilder, StressJournal, InnerCriticReframer, PositivePerspective, RelaxationExerciseHistory
from .models import UserExperience, ExperienceLevel, AchievementBadge, UserBadge, UserStoryProgress, StoryChapter
from onboarding.models import GamificationUserAssignment, VariantType

ACTION_REWARDS = {
    'ADD_STRESS_JOURNAL': {
        'base_xp': 10,
        'deep_reflection_bonus_xp': 5,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'situation_description',
    },
    'ADD_CONFIDENCE_BUILDER': {
        'base_xp': 15,
        'deep_reflection_bonus_xp': 5,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'success_description',
    },
    # TODO: dodanie narzędzi 
}

def process_activity(user, action_type, **kwargs):
    """
    Główna funkcja przetwarzająca aktywność użytkownika i przyznająca nagrody.
    """
    try:
        assignment = user.gamification_assignment
        if assignment.variant.variant_type == VariantType.POINTS_AND_LEVELS:
            config = ACTION_REWARDS.get(action_type)
            if config:
                total_xp = config.get('base_xp', 0)

                reflection_field = config.get('reflection_field_name')
                min_length = config.get('min_length_for_bonus')
                
                instance = kwargs.get('instance')

                if instance and reflection_field and min_length:
                    content = getattr(instance, reflection_field, "")
                    if len(content) >= min_length:
                        total_xp += config.get('deep_reflection_bonus_xp', 0)
                
                if total_xp > 0:
                    add_experience(user, total_xp)
    except GamificationUserAssignment.DoesNotExist:
        pass
    check_and_award_badges(user)
    check_and_update_narrative_progress(user)

def add_experience(user, xp_to_add):
    """
    Dodaje punkty doświadczenia (XP) do konta użytkownika,
    sprawdza awans na wyższy poziom i aktualizuje postęp.
    """
    if xp_to_add <= 0:
        return None

    first_level = ExperienceLevel.objects.order_by('level_number').first()
    if not first_level:
        return None

    experience, created = UserExperience.objects.get_or_create(
        user=user,
        defaults={'current_level': first_level, 'total_xp': 0}
    )

    # Dodajemy punkty
    experience.total_xp += xp_to_add
    experience.last_xp_gained = timezone.now()

    # Logika sprawdzania awansu na wyższy poziom
    all_levels = ExperienceLevel.objects.order_by('level_number')
    new_level = experience.current_level

    for level in all_levels:
        if experience.total_xp >= level.required_xp:
            new_level = level
        else:
            break
    
    experience.current_level = new_level

    # Obliczenie, ile XP brakuje do następnego poziomu
    next_level = all_levels.filter(level_number=new_level.level_number + 1).first()
    if next_level:
        experience.xp_to_next_level = next_level.required_xp - experience.total_xp
    else:
        # Użytkownik osiągnął maksymalny poziom
        experience.xp_to_next_level = 0
    
    experience.save()
    return experience

TOOL_MODEL_MAP = {
    "StressJournal": StressJournal,
    "ConfidenceBuilder": ConfidenceBuilder,
    "InnerCriticReframer": InnerCriticReframer,
    "PositivePerspective": PositivePerspective,
    "RelaxationExerciseHistory": RelaxationExerciseHistory,
}


def check_and_award_badges(user):
    """
    Sprawdza, czy użytkownik spełnia warunki do zdobycia odznak i przyznaje je
    """
    awarded = []
    for badge in AchievementBadge.objects.all():
        criteria = badge.criteria
        tool = criteria.get("tool")
        badge_type = criteria.get("type")
        threshold = criteria.get("threshold")

        if tool in TOOL_MODEL_MAP and badge_type == "count":
            Model = TOOL_MODEL_MAP[tool]
            count = Model.objects.filter(user=user).count()
            if count >= threshold:
                user_badge, created = UserBadge.objects.get_or_create(
                    user=user,
                    badge=badge
                )
                if created:
                    awarded.append(user_badge)
    return awarded

def check_and_update_narrative_progress(user):
    """
    Sprawdza postęp użytkownika w narracji i aktualizuje jego status jeśli spełnia warunki
    """
    # sprawdzenie czy użytkownik jest w wariance grywalizacji wykorzystującej narrację
    try:
        assignment = user.gamification_assignment
        if assignment.variant.variant_type != VariantType.NARRATIVE_JOURNEY:
            return
    except GamificationUserAssignment.DoesNotExist:
        return
    
    # pobranie pierwszego rozdziału
    first_chapter = StoryChapter.objects.order_by('chapter_number').first()
    if not first_chapter:
        return 

    progress, created = UserStoryProgress.objects.get_or_create(
        user=user,
        defaults={'current_chapter': first_chapter}
    )

    # znalezienie następnego rozdziału do odblokowania
    next_chapter_number = progress.current_chapter.chapter_number + 1
    next_chapter = StoryChapter.objects.filter(chapter_number=next_chapter_number).first()

    if not next_chapter:
        return

    criteria = next_chapter.unlock_criteria
    tool_name = criteria.get("tool")
    required_count = criteria.get("count")

    if tool_name in TOOL_MODEL_MAP and required_count is not None:
        Model = TOOL_MODEL_MAP[tool_name]
        current_count = Model.objects.filter(user=user).count()

        if current_count >= required_count:
            # Użytkownik spełnia warunki do odblokowania następnego rozdziału
            progress.current_chapter = next_chapter
            progress.progress_in_chapter = {}
            progress.save()