import uuid
from django.db import models
from users.models import CustomUser
try:
    from fernet_fields import EncryptedTextField, EncryptedJSONField
except Exception:  # pragma: no cover - fallback for alternate import paths
    from fernet_fields.fields import EncryptedTextField, EncryptedJSONField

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


class AIJournalEntry(models.Model):
    class ToolType(models.TextChoices):
        NAVIGATOR_SPOKOJU = 'NAVIGATOR_SPOKOJU', 'Navigator Spokoju'
        TRANSFORMATOR_ZMARTWIEN = 'TRANSFORMATOR_ZMARTWIEN', 'Transformator Zmartwień'
        TRENER_PEWNOSCI = 'TRENER_PEWNOSCI', 'Trener Pewności'
        SKARBIEC_DOWODOW = 'SKARBIEC_DOWODOW', 'Skarbiec Dowodów'
        KULTYWATOR_NADZIEI = 'KULTYWATOR_NADZIEI', 'Kultywator Nadziei'
        GENERATOR_PERSPEKTYW = 'GENERATOR_PERSPEKTYW', 'Generator Perspektyw'

    user = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='ai_journal_entries',
    )
    tool_type = models.CharField(
        max_length=32,
        choices=ToolType.choices,
    )
    session_id = models.UUIDField(default=uuid.uuid4, editable=False)
    user_input = EncryptedTextField()
    ai_response = EncryptedJSONField(null=True, blank=True)
    user_feedback = models.CharField(
        max_length=11,
        choices=AIFeedback.choices,
        default=AIFeedback.NO_FEEDBACK,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Wpis #{self.id} ({self.get_tool_type_display()})"
