from django.utils import timezone

from tools.models import ConfidenceBuilder, StressJournal, InnerCriticReframer, PositivePerspective, RelaxationExerciseHistory
from .models import UserExperience, ExperienceLevel, AchievementBadge, UserBadge, UserStoryProgress, StoryChapter
from onboarding.models import GamificationUserAssignment, VariantType

def add_experience(user, xp):
    """
    Przyznaje użytkownikowi doświadczenie (XP) i aktualizuje jego poziom, jeśli to konieczne
    """
    if xp <= 0:
        return None

    # Pobranie lub utworzenie UserExperience dla użytkownika
    user_experience, created = UserExperience.objects.get_or_create(
        user=user,
        defaults={
            'total_xp': 0,
            'current_level': ExperienceLevel.objects.order_by('level_number').first(),
            'xp_to_next_level': 0
        }
    )

    # Dodanie punktów doświadczenia
    user_experience.total_xp += xp
    user_experience.last_xp_gained = timezone.now()

    # pobranie wszystkich poziomów doświadczenia
    experience_levels = list(ExperienceLevel.objects.order_by('level_number'))
    current_level = user_experience.current_level
    new_level = current_level

    for level in experience_levels:
        if user_experience.total_xp >= level.required_xp:
            new_level = level
        else:
            break

    user_experience.current_level = new_level

    # szukanie kolejnego poziomu
    next_level = None
    for level in experience_levels:
        if level.level_number > new_level.level_number:
            next_level = level
            break
    
    if next_level:
        user_experience.xp_to_next_level = next_level.required_xp - user_experience.total_xp
    else:
        user_experience.xp_to_next_level = 0
    
    user_experience.save()
    
    # Automatyczne sprawdzenie i przyznanie odznak po dodaniu doświadczenia
    check_and_award_badges(user)
    
    return user_experience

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