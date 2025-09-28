from django.db import models
from django.conf import settings
from onboarding.models import Path, GamificationVariant

class ActivityType(models.TextChoices):
    # Aktywności systemowe
    USER_REGISTERED = 'USER_REGISTERED', 'Zarejestrowano użytkownika'
    FIRST_LOGIN_REWARDED = 'FIRST_LOGIN_REWARDED', 'Nagroda za pierwsze logowanie'
    DASHBOARD_VISIT = 'DASHBOARD_VISIT', 'Wizyta na dashboardzie'

    # Aktywności związane z AI
    AI_RESPONSE_GENERATED = 'AI_RESPONSE_GENERATED', 'Wygenerowano odpowiedź AI'
    AI_FEEDBACK_GIVEN = 'AI_FEEDBACK_GIVEN', 'Oceniono odpowiedź AI'

    # Aktywności związane z narzędziami AI
    AI_TOOL_SESSION_STARTED = 'AI_TOOL_SESSION_STARTED', 'Rozpoczęto sesję z narzędziem AI'
    AI_TOOL_SESSION_COMPLETED = 'AI_TOOL_SESSION_COMPLETED', 'Ukończono sesję z narzędziem AI'
    AI_TOOL_ONE_SHOT_USED = 'AI_TOOL_ONE_SHOT_USED', 'Użyto narzędzia jednostrzałowego AI'
    MEMORY_FRAGMENT_CREATED = 'MEMORY_FRAGMENT_CREATED', 'Utworzono fragment pamięci AI'
    PATH_CHAT_MESSAGE_SENT = 'PATH_CHAT_MESSAGE_SENT', 'Wysłano wiadomość na czacie ścieżki'
    PATH_CHAT_SESSION_STARTED = 'PATH_CHAT_SESSION_STARTED', 'Rozpoczęto sesję czatu ścieżki'
    PATH_CHAT_SESSION_ENDED = 'PATH_CHAT_SESSION_ENDED', 'Zamknięto sesję czatu ścieżki'
    PATH_CHAT_SESSION_MARKED_FOR_DISTILLATION = 'PATH_CHAT_SESSION_MARKED_FOR_DISTILLATION', 'Sesję oznaczono do destylacji'
    PATH_CHAT_SESSION_DISTILLED = 'PATH_CHAT_SESSION_DISTILLED', 'Wydestylowano sesję czatu ścieżki'
    PATH_CHAT_SESSION_AUTO_CLOSED = 'PATH_CHAT_SESSION_AUTO_CLOSED', 'Automatycznie zamknięto nieaktywną sesję czatu'

    GRATITUDE_JOURNAL_ENTRY_CREATED = 'GRATITUDE_JOURNAL_ENTRY_CREATED', 'Dodano wpis dziennika wdzięczności'
    GRATITUDE_JOURNAL_ANSWER_RECORDED = 'GRATITUDE_JOURNAL_ANSWER_RECORDED', 'Dodano odpowiedź w dzienniku wdzięczności'

    # Aktywności grywalizacyjne
    LEVEL_UP = 'LEVEL_UP', 'Zdobyto Nowy Poziom'
    BADGE_EARNED = 'BADGE_EARNED', 'Zdobyto Odznakę'
    STORY_PROGRESS = 'STORY_PROGRESS', 'Postęp w Fabule'

    WELCOME_PANEL_VIEW = 'WELCOME_PANEL_VIEW', 'Wyświetlono panel powitalny'
    WELCOME_TOOL_CLICK = 'WELCOME_TOOL_CLICK', 'Kliknięto narzędzie w panelu'

    MOOD_CHECKIN_RECORDED = 'MOOD_CHECKIN_RECORDED', 'Zapisano nastrój'

    # Aktywności Sejfu Sukcesów
    SUCCESS_VAULT_MANUAL_ADDED = 'SUCCESS_VAULT_MANUAL_ADDED', 'Dodano sukces ręcznie'
    SUCCESS_VAULT_FAVORITED = 'SUCCESS_VAULT_FAVORITED', 'Dodano sukces do ulubionych'
    SUCCESS_VAULT_UNFAVORITED = 'SUCCESS_VAULT_UNFAVORITED', 'Usunięto sukces z ulubionych'
    SUCCESS_VAULT_DELETED = 'SUCCESS_VAULT_DELETED', 'Usunięto sukces z Sejfu'
    SUCCESS_VAULT_ACHIEVEMENT_RECORDED = 'SUCCESS_VAULT_ACHIEVEMENT_RECORDED', 'Dodano osiągnięcie do Sejfu'

    AFFIRMATIONS_GENERATED = 'AFFIRMATIONS_GENERATED', 'Wygenerowano afirmacje'

    ACTION_PLAN_CREATED = 'ACTION_PLAN_CREATED', 'Utworzono plan działania'
    ACTION_STEP_COMPLETED = 'ACTION_STEP_COMPLETED', 'Ukończono krok w planie działania'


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
    

class ResearchMetrics(models.Model):
    """
    Zagregowane, okresowe metryki aktywności i skuteczności dla każdego użytkownika.
    Obliczane na podstawie UserActivity.
    """
    # kontekst podsumowania, -> użytkownik, ścieżka, wariant grywalizacji
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='research_metrics'
    )
    path = models.ForeignKey(Path, on_delete=models.CASCADE)
    variant = models.ForeignKey(GamificationVariant, on_delete=models.CASCADE)

    # Ramy czasowe, których dotyczy podsumowanie
    period_start = models.DateField()
    period_end = models.DateField()

    # Metryki Zaangażowania i Aktywności
    days_active = models.PositiveIntegerField(default=0, help_text="Liczba dni aktywnych w okresie")
    total_sessions = models.PositiveIntegerField(default=0, help_text="Liczba sesji aktywności")
    total_entries = models.PositiveIntegerField(default=0, help_text="Liczba wpisów w dziennikach")
    regularity_index = models.FloatField(default=0.0, help_text="Wskaźnik regularności (dni aktywne / dni w okresie)")
    engagement_depth = models.FloatField(default=0.0, help_text="Średnia liczba wpisów na aktywny dzień")
    
    # Metryki Skuteczności
    avg_stress_reduction = models.FloatField(null=True, blank=True) # Średni spadek stresu
    avg_confidence_boost = models.FloatField(null=True, blank=True) # Średni wzrost pewności siebie
    avg_optimism_increase = models.FloatField(null=True, blank=True) # Średni wzrost optymizmu

    # Metryki Użycia
    feature_usage = models.JSONField(default=dict) # Słownik z użyciem funkcji, np. {'stress_journal': 10, 'relaxation_techniques': 5}

    # Metadane
    calculated_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-period_end', 'user']
        verbose_name = "Research Metric"
        verbose_name_plural = "Research Metrics"
        unique_together = ('user', 'path', 'variant', 'period_end') # Unikalność metryk dla użytkownika, ścieżki i wariantu w danym okresie

    def __str__(self):
        return f"Metrics for {self.user.email} ending {self.period_end}"
