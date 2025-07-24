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

# ---- DZIENNIK STRESU ----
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

# ---- TRENER RELAKSU ----
class RelaxationTechnique(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField()
    instructions = models.TextField()
    duration_minutes = models.PositiveSmallIntegerField()
    category = models.CharField(max_length=50)
    difficulty_level = models.PositiveSmallIntegerField()
    audio_url = models.URLField(max_length=500, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class RelaxationExerciseHistory(models.Model):
    AI_MODE_CHOICES = [
        ('SELECT', 'AI dobiera ćwiczenie'),
        ('GENERATE', 'AI generuje komentarz'),
        ('NONE', 'Brak AI'),
    ]

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='relaxation_exercises')
    technique = models.ForeignKey('RelaxationTechnique', on_delete=models.SET_NULL, null=True, related_name='exercise_histories')
    ai_enabled = models.BooleanField(default=False)
    ai_mode = models.CharField(max_length=10, choices=AI_MODE_CHOICES, default='NONE')
    ai_technique = models.ForeignKey('RelaxationTechnique', on_delete=models.SET_NULL, null=True, blank=True, related_name='ai_suggested_histories')
    ai_recommendation = models.TextField(null=True, blank=True)
    stress_before = models.PositiveSmallIntegerField()
    stress_after = models.PositiveSmallIntegerField()
    notes = models.TextField(null=True, blank=True)
    completed_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.user.email} | {self.technique} | {self.completed_at}'

# ---- PEWNY KROK ----
class ConfidenceBuilder(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='confidence_entries')
    success_title = models.CharField(max_length=200)
    success_description = models.TextField()
    strengths_identified = models.TextField()
    emotions_felt = models.TextField(blank=True, null=True)
    lessons_learned = models.TextField(blank=True, null=True)
    confidence_boost = models.PositiveSmallIntegerField()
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
        return f'{self.user.email} | {self.success_title} | {self.created_at}'
    
class InnerCriticReframer(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='inner_critic_entries')
    critic_statement = models.TextField()
    context = models.TextField(blank=True, null=True)
    user_reframed_narrative = models.TextField(blank=True, null=True)
    ai_enabled = models.BooleanField(default=False)
    ai_response = models.TextField(blank=True, null=True)
    ai_reframed_narrative = models.TextField(blank=True, null=True)
    ai_feedback = models.CharField(
        max_length=11,
        choices=AIFeedback.choices,
        default=AIFeedback.NO_FEEDBACK
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.user.email} | {self.critic_statement[:50]}... | {self.created_at}'
    

# ---- SZTUKA OPTYMIZMU ----
class PositivePerspective(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='positive_perspectives')
    challenge_description = models.TextField()
    initial_thoughts = models.TextField(blank=True, null=True)
    reframed_perspective = models.TextField()
    positive_aspects = models.TextField(blank=True, null=True)
    gratitude_notes = models.TextField(blank=True, null=True)
    future_possibilities = models.TextField(blank=True, null=True)
    optimism_level = models.PositiveSmallIntegerField()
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
        return f'{self.user.email} | {self.reframed_perspective[:50]}... | {self.created_at}'
    

# ---- DZIENNIK DOBRYCH CHWIL ----
class GoodMomentsJournal(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='good_moments_entries')
    title = models.CharField(max_length=200)
    content = models.TextField()
    category = models.CharField(max_length=50, blank=True, null=True)
    tags = models.JSONField(blank=True, null=True, help_text="Lista tagów jako tablica stringów")
    image_url = models.URLField(max_length=500, blank=True, null=True)
    inspiration_source = models.CharField(max_length=200, blank=True, null=True)
    is_favorite = models.BooleanField(default=False)
    
    ai_enabled = models.BooleanField(default=False)
    ai_response = models.TextField(blank=True, null=True)
    ai_feedback = models.CharField(
        max_length=11,
        choices=AIFeedback.choices,
        default=AIFeedback.NO_FEEDBACK
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.email} | {self.title[:50]}... | {self.created_at}'