from django.db import models
from users.models import CustomUser
from onboarding.models import Path

# --- XP ---
class ExperienceLevel(models.Model):
    level_number = models.IntegerField(unique=True)
    required_xp = models.IntegerField()
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    icon_url = models.CharField(max_length=500, blank=True, null=True)
    rewards = models.JSONField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Poziom {self.level_number} ({self.name})'

class UserExperience(models.Model):
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='experience')
    total_xp = models.IntegerField(default=0)
    current_level = models.ForeignKey(ExperienceLevel, to_field='level_number', on_delete=models.PROTECT, default=1)
    xp_to_next_level = models.IntegerField()
    last_xp_gained = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.user.email} | XP: {self.total_xp} | Poziom: {self.current_level.level_number}'

# --- ODZNAKI ---
class BadgeRarity(models.TextChoices):
    COMMON = 'COMMON', 'Pospolita'
    UNCOMMON = 'UNCOMMON', 'Niepospolita'
    RARE = 'RARE', 'Rzadka'
    EPIC = 'EPIC', 'Epicka'
    LEGENDARY = 'LEGENDARY', 'Legendarna'

class AchievementBadge(models.Model):
    path = models.ForeignKey(
        Path,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='badges',
        help_text="Ścieżka, do której przypisana jest ta odznaka. Może być pusta."
    )
    code_name = models.CharField(max_length=100, unique=True, help_text="Unikalny kod odznaki, np. STRESS_JOURNAL_LVL1")
    display_name = models.CharField(max_length=150, help_text="Nazwa odznaki wyświetlana użytkownikowi")

    description = models.TextField()
    rarity = models.CharField(max_length=10, choices=BadgeRarity.choices, default=BadgeRarity.COMMON)
    icon_url = models.URLField(max_length=500, blank=True, null=True)
    criteria = models.JSONField(help_text="Warunki zdobycia (opis, liczby, typ narzędzia itp.)")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.display_name} ({self.get_rarity_display()})"

class UserBadge(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='badges')
    badge = models.ForeignKey(AchievementBadge, on_delete=models.CASCADE, related_name='user_badges')
    earned_at = models.DateTimeField(auto_now_add=True)
    progress_data = models.JSONField(blank=True, null=True, help_text="Progres do zdobycia odznaki")

    class Meta:
        unique_together = ('user', 'badge')

    def __str__(self):
        return f"{self.user.email} - {self.badge.name}"
    
# --- NARRACJA ---
class StoryChapter(models.Model):
    path = models.ForeignKey(
        Path,
        on_delete=models.CASCADE,
        related_name='story_chapters',
        help_text="Ścieżka, do której należy ten rozdział fabularny."
    )

    chapter_number = models.PositiveIntegerField(help_text="Numer rozdziału")
    title = models.CharField(max_length=200, help_text="Tytuł rozdziału")
    description = models.TextField(help_text="Fabuła lub opis tego etapu podróży")

    unlock_criteria = models.JSONField(
        help_text="Warunki odblokowania rozdziału (np. zdobycie określonej liczby XP, ukończenie zadania itp.)"
    )

    class Meta:
        ordering = ['chapter_number']
        verbose_name = "Rozdział"
        verbose_name_plural = "Rozdziały"
        unique_together = ('path', 'chapter_number')

    def __str__(self):
        return f"Rozdział {self.chapter_number}: {self.title}"
    
class UserStoryProgress(models.Model):
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='story_progress')
    current_chapter = models.ForeignKey(StoryChapter, on_delete=models.PROTECT, related_name='user_progress')
    progress_in_chapter = models.JSONField(
        default=dict,
        blank=True,
        help_text="Progres w rozdziale (np. ukończone zadania, zdobyte przedmioty itp.)"
    )
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Postęp narracji dla {self.user.email} - Rozdział {self.current_chapter.chapter_number}"
    