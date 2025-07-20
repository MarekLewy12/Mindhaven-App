from django.utils import timezone
from .models import UserExperience, ExperienceLevel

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
    return user_experience
