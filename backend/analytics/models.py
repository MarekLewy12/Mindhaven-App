from django.db import models
from django.conf import settings
from onboarding.models import Path, GamificationVariant

class ActivityType(models.TextChoices):
    # Wpisy w narzędziach
    STRESS_JOURNAL_ENTRY = 'STRESS_JOURNAL_ENTRY', 'Wpis w Dzienniku Stresu'
    CONFIDENCE_BUILDER_ENTRY = 'CONFIDENCE_BUILDER_ENTRY', 'Wpis w Konstruktorze Pewności Siebie'
    INNER_CRITIC_REFRAMER_ENTRY = 'INNER_CRITIC_REFRAMER_ENTRY', 'Wpis w Rozbrajaczu Wewnętrznego Krytyka'
    POSITIVE_PERSPECTIVE_ENTRY = 'POSITIVE_PERSPECTIVE_ENTRY', 'Wpis w Pozytywnej Perspektywie'
    GOOD_MOMENT_ADDED = 'GOOD_MOMENT_ADDED', 'Dodano Dobry Moment'
    RELAXATION_COMPLETED = 'RELAXATION_COMPLETED', 'Ukończono Ćwiczenie Relaksacyjne'
    
    # Aktywności systemowe
    USER_REGISTERED = 'USER_REGISTERED', 'Zarejestrowano użytkownika'
    FIRST_LOGIN_REWARDED = 'FIRST_LOGIN_REWARDED', 'Nagroda za pierwsze logowanie'
    
    # Aktywności związane z AI
    AI_RESPONSE_GENERATED = 'AI_RESPONSE_GENERATED', 'Wygenerowano odpowiedź AI'
    AI_FEEDBACK_GIVEN = 'AI_FEEDBACK_GIVEN', 'Oceniono odpowiedź AI'
    
    # Aktywności grywalizacyjne
    LEVEL_UP = 'LEVEL_UP', 'Zdobyto Nowy Poziom'
    BADGE_EARNED = 'BADGE_EARNED', 'Zdobyto Odznakę'
    STORY_PROGRESS = 'STORY_PROGRESS', 'Postęp w Fabule'


class UserActivity(models.Model):
    """
    Log wszystkich aktywności użytkownika w aplikacji.
    Używany do analizy porównawczej i badania efektywności
    """
    user = models.ForeignKey( # KTO
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='activities'
    )
    
    activity_type = models.CharField( # CO
        max_length=50, 
        choices=ActivityType.choices
    )
    
    activity_data = models.JSONField( # Dodatkowe dane aktywności, np. ID wpisu w dzienniku
        blank=True, 
        null=True, 
        help_text="Dane związane z aktywnością, np. ID wpisu w dzienniku"
    )
    
    xp_earned = models.IntegerField(default=0) # Ilość zdobytych punktów doświadczenia
    

    path = models.ForeignKey( # ŚCIEŻKA
        Path, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True
    )
    
    variant = models.ForeignKey( # WARIANT GRYWALIZACYJNY
        GamificationVariant, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True
    )

    created_at = models.DateTimeField( # KIEDY
        auto_now_add=True,
        db_index=True
    )

    class Meta:
        ordering = ['-created_at']
        verbose_name = "User Activity"
        verbose_name_plural = "User Activities"

    def __str__(self):
        return f"{self.user.email} - {self.get_activity_type_display()} @ {self.created_at.strftime('%Y-%m-%d %H:%M')}"