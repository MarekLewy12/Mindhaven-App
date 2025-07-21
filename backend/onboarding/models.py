from django.conf import settings
from django.db import models


class VariantType(models.TextChoices):
    POINTS_AND_LEVELS = "POINTS_AND_LEVELS", "Punkty i poziomy"
    BADGES_AND_ACHIEVEMENTS = "BADGES_AND_ACHIEVEMENTS", "Odznaki i osiągnięcia"
    NARRATIVE_JOURNEY = "NARRATIVE_JOURNEY", "Narracyjna podróż"


class Path(models.Model):
    code_name = models.CharField(
        max_length=50,
        unique=True,
        help_text="Unikalny identyfikator (np. CALM_OASIS)",
    )
    display_name = models.CharField(max_length=150)
    description = models.TextField()

    def __str__(self) -> str:  # pragma: no cover
        return self.display_name


class GamificationVariant(models.Model):
    variant_type = models.CharField(
        max_length=30,
        choices=VariantType.choices,
        unique=True,
    )
    display_name = models.CharField(max_length=100)
    description = models.TextField()
    config = models.JSONField(
        help_text="Dowolna konfiguracja (np. poziomy, progi XP, grafika UI)"
    )
    is_active = models.BooleanField(default=True)

    def __str__(self) -> str:  # pragma: no cover
        return self.display_name


class UserPathSelection(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="path_selection",
    )
    path = models.ForeignKey(Path, on_delete=models.PROTECT)
    completed_onboarding = models.BooleanField(default=False)
    selected_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Wybór ścieżki użytkownika"
        verbose_name_plural = "Wybory ścieżek użytkowników"

    def __str__(self) -> str:  # pragma: no cover
        return f"{self.user} → {self.path}"


class GamificationUserAssignment(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="gamification_assignment",
    )
    variant = models.ForeignKey(GamificationVariant, on_delete=models.PROTECT)
    assigned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Przypisanie wariantu"
        verbose_name_plural = "Przypisania wariantów"

    def __str__(self) -> str:  # pragma: no cover
        return f"{self.user} → {self.variant}"
