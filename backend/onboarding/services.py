import random

from django.db import IntegrityError, transaction
from django.db.models import Count
from .models import GamificationVariant, GamificationUserAssignment


def assign_variant(user):
    """
    Przypisuje wariant grywalizacji do użytkownika.
    Zasada: wybierz najmniej obciążony aktywny wariant; przy remisie losowo.
    """
    try:
        return user.gamification_assignment  # już przypisany
    except GamificationUserAssignment.DoesNotExist:
        pass

    with transaction.atomic():
        # blokowanie aktywnych wariantów na czas wyboru
        variants = list(
            GamificationVariant.objects
            .filter(is_active=True)
            .select_for_update()
        )
        if not variants:
            raise RuntimeError("Brak aktywnych wariantów grywalizacji")

        counts = (
            GamificationUserAssignment.objects
            .filter(variant__in=variants)
            .values('variant')
            .annotate(num_assigned=Count('id'))
        )
        counts_map = {item['variant']: item['num_assigned'] for item in counts}

        min_count = None
        least_loaded = []
        for variant in variants:
            variant_count = counts_map.get(variant.id, 0)
            if min_count is None or variant_count < min_count:
                min_count = variant_count
                least_loaded = [variant]
            elif variant_count == min_count:
                least_loaded.append(variant)

        variant = random.choice(least_loaded) if len(least_loaded) > 1 else least_loaded[0]

        # przypisanie
        try:
            assignment = GamificationUserAssignment.objects.create(user=user, variant=variant)
        except IntegrityError:
            assignment = user.gamification_assignment  # ktoś inny przypisał w międzyczasie

        if assignment.variant.variant_type == 'POINTS_AND_LEVELS':
            from gamification.models import ExperienceLevel, UserExperience
            first_level = ExperienceLevel.objects.order_by('level_number').first()
            if first_level:
                next_level = ExperienceLevel.objects.filter(level_number=first_level.level_number + 1).first()
                xp_to_next = next_level.required_xp if next_level else 0
                UserExperience.objects.get_or_create(
                    user=user,
                    defaults={'current_level': first_level, 'total_xp': 0, 'xp_to_next_level': xp_to_next}
                )

        return assignment
