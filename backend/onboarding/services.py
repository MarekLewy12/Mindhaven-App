from django.db import transaction
from .models import GamificationVariant, GamificationUserAssignment


def assign_variant(user):
    """
    Przypisuje wariant grywalizacji do użytkownika.
    Na potrzeby testów: zawsze przypisuje POINTS_AND_LEVELS (XP) jeśli dostępny.
    """
    try:
        return user.gamification_assignment  # już przypisany
    except GamificationUserAssignment.DoesNotExist:
        pass

    with transaction.atomic():
        active = list(GamificationVariant.objects.filter(is_active=True))
        if not active:
            raise RuntimeError("Brak aktywnych wariantów grywalizacji!")

        # Na potrzeby testów - zawsze przypisuj POINTS_AND_LEVELS jeśli dostępny
        variant = next((v for v in active if v.variant_type == 'POINTS_AND_LEVELS'), None)
        if not variant:
            # Fallback do pierwszego dostępnego jeśli POINTS_AND_LEVELS nie jest aktywny
            variant = active[0]
            
        assignment = GamificationUserAssignment.objects.create(user=user, variant=variant)
        
        # Jeśli przypisano wariant POINTS_AND_LEVELS, utwórz UserExperience
        if variant.variant_type == 'POINTS_AND_LEVELS':
            from gamification.models import ExperienceLevel, UserExperience
            
            first_level = ExperienceLevel.objects.order_by('level_number').first()
            if first_level:
                next_level = ExperienceLevel.objects.filter(
                    level_number=first_level.level_number + 1
                ).first()
                xp_to_next = next_level.required_xp if next_level else 0
                
                UserExperience.objects.get_or_create(
                    user=user,
                    defaults={
                        'current_level': first_level,
                        'total_xp': 0,
                        'xp_to_next_level': xp_to_next
                    }
                )
        
        return assignment
