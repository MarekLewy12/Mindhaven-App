import random
from django.db import transaction
from .models import GamificationVariant, GamificationUserAssignment


def assign_variant(user):
    """
    Przypisuje losowy, aktywny wariant grywalizacji do użytkownik, używając transakcji
    """
    try:
        return user.gamification_assignment  # już przypisany
    except GamificationUserAssignment.DoesNotExist:
        pass

    with transaction.atomic():
        active = list(GamificationVariant.objects.filter(is_active=True))
        if not active:
            raise RuntimeError("Brak aktywnych wariantów grywalizacji!")

        variant = random.choice(active)
        return GamificationUserAssignment.objects.create(user=user, variant=variant)
