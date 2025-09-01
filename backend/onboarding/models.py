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

class PathPresentation(models.Model):
    """
    Przechowuje dane prezentacyjne dla modelu ścieżki.
    """
    path = models.OneToOneField(
        Path, 
        on_delete=models.CASCADE, 
        related_name="presentation",
        primary_key=True
    )
    subtitle = models.CharField(max_length=255, blank=True, help_text="Krótki podtytuł widoczny pod nazwą.")
    icon = models.CharField(max_length=10, blank=True, help_text="Emoji lub ikona reprezentująca ścieżkę.")
    color_theme = models.CharField(max_length=20, default="primary", help_text="Główny kolor tematyczny")
    bg_gradient = models.CharField(max_length=255, blank=True, help_text="CSS-owy gradient tła dla karty.")
    features = models.JSONField(default=list, blank=True, help_text="Lista cech lub korzyści w formacie JSON.")
    ideal_for = models.CharField(max_length=255, blank=True, help_text="Opis dla kogo jest ta ścieżka.")
    display_order = models.PositiveIntegerField(default=0, help_text="Kolejność wyświetlania na liście.")
    
    # MODAL
    philosophy = models.TextField(blank=True, help_text='Głębsze wyjaśnienie filozofii i podejścia ścieżki.')
    tools_in_path = models.JSONField(default=list, blank=True, help_text='Lista narzędzi (np. [{"name": "Dziennik", "desc": "..."}]).')
    gamification_example = models.TextField(blank=True, help_text='Krótki przykład, jak grywalizacja działa w tej ścieżce.')

    class Meta:
        ordering = ['display_order']

    def __str__(self) -> str:
        return f"Wygląd dla: {self.path.display_name}"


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
