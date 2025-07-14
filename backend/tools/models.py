from django.db import models
from users.models import CustomUser

class StressLevel(models.TextChoices):
    VERY_LOW = 'VERY_LOW', 'Bardzo niski'
    LOW = 'LOW', 'Niski'
    MEDIUM = 'MEDIUM', 'Średni'
    HIGH = 'HIGH', 'Wysoki'
    VERY_HIGH = 'VERY_HIGH', 'Bardzo wysoki'

class AIFeedback(models.TextChoices):
    HELPFUL = 'HELPFUL', 'Pomocne'
    NOT_HELPFUL = 'NOT_HELPFUL', 'Niepomocne'
    NO_FEEDBACK = 'NO_FEEDBACK', 'Brak oceny'

class StressJournal(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='stress_entries')
    situation_description = models.TextField()
    stress_level = models.CharField(max_length=10, choices=StressLevel.choices)
    physical_reactions = models.TextField(blank=True, null=True)
    emotional_reactions = models.TextField(blank=True, null=True)
    thought_patterns = models.TextField(blank=True, null=True)
    coping_strategy = models.TextField()
    strategy_effectiveness = models.PositiveSmallIntegerField()
    insights = models.TextField(blank=True, null=True)
    ai_enabled = models.BooleanField(default=False)
    ai_response = models.TextField(blank=True, null=True)
    ai_feedback = models.CharField(
        max_length=11,
        choices=AIFeedback.choices,
        default=AIFeedback.NO_FEEDBACK
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.user.email} | {self.created_at} | {self.stress_level}'
