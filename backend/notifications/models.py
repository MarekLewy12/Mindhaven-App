from django.db import models
from django.conf import settings

class NotificationType(models.TextChoices):
    # --- Grywalizacja ---
    LEVEL_UP = 'LEVEL_UP', 'Nowy poziom'
    BADGE_EARNED = 'BADGE_EARNED', 'Zdobyto odznakę'
    STORY_PROGRESS = 'STORY_PROGRESS', 'Postęp w fabule'
    # --- Ogólne / Systemowe ---
    WELCOME = 'WELCOME', 'Wiadomość powitalna'
    AI_RESPONSE_READY = 'AI_RESPONSE_READY', 'Odpowiedź AI jest gotowa'
    # --- Przyszłościowe ---
    STREAK_REMINDER = 'STREAK_REMINDER', 'Przypomnienie o serii'

class Notification(models.Model):
    """
    Model przechowujący pojedyncze powiadomienie dla użytkownika.
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications',
        help_text="Użytkownik, do którego należy to powiadomienie."
    )
    notification_type = models.CharField(
        max_length=20,
        choices=NotificationType.choices,
        help_text="Typ powiadomienia, np. awans na nowy poziom."
    )
    message = models.CharField(
        max_length=255,
        help_text="Pełna treść powiadomienia wyświetlana użytkownikowi."
    )
    is_read = models.BooleanField(
        default=False,
        help_text="Status powiadomienia (przeczytane/nieprzeczytane)."
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text="Data i czas utworzenia powiadomienia."
    )

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_read']),
        ]

    def __str__(self):
        read_status = "Przeczytane" if self.is_read else "Nowe"
        return f"Powiadomienie dla {self.user.email}: '{self.message[:30]}...' ({read_status})"
