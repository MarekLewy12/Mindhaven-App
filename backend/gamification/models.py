from django.db import models
from users.models import CustomUser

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
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField()
    rarity = models.CharField(max_length=10, choices=BadgeRarity.choices, default=BadgeRarity.COMMON)
    icon_url = models.URLField(max_length=500, blank=True, null=True)
    criteria = models.JSONField(help_text="Warunki zdobycia (opis, liczby, typ narzędzia itp.)")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.get_rarity_display()})"

class UserBadge(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='badges')
    badge = models.ForeignKey(AchievementBadge, on_delete=models.CASCADE, related_name='user_badges')
    earned_at = models.DateTimeField(auto_now_add=True)
    progress_data = models.JSONField(blank=True, null=True, help_text="Progres do zdobycia odznaki")

    class Meta:
        unique_together = ('user', 'badge')

    def __str__(self):
        return f"{self.user.email} - {self.badge.name}"