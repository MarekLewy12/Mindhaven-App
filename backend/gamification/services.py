from django.utils import timezone

from tools.models import ConfidenceBuilder, StressJournal, InnerCriticReframer, PositivePerspective, RelaxationExerciseHistory
from .models import UserExperience, ExperienceLevel, AchievementBadge, UserBadge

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
         