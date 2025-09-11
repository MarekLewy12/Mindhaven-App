import uuid
from django.db import models
from users.models import CustomUser
from encrypted_fields.fields import EncryptedTextField, EncryptedJSONField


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
    # Etap 1: diagnostyka
    diagnostic_summary = EncryptedJSONField(
        null=True,
        blank=True,
        help_text="Ustrukturyzowane podsumowanie sytuacji przez AI po etapie diagnostyki.",
    )
    cognitive_distortion_identified = models.CharField(
        max_length=100,
        null=True,
        blank=True,
        help_text="Kod zidentyfikowanego zniekształcenia poznawczego, np. 'katastrofizacja'.",
    )

    # Etap 2: arena przeformułowań
    reframing_challenge_data = EncryptedJSONField(
        null=True,
        blank=True,
        help_text="Zapis interakcji z Areny Przeformułowań (wyzwanie AI, odpowiedź usera).",
    )

    # Etap 3: finalny pakiet interwencji
    intervention_toolkit = EncryptedJSONField(
        null=True,
        blank=True,
        help_text="Finalny, wygenerowany przez AI pakiet: {technika, mikro_eksperyment, pytanie_kompas}",
    )

    session_feedback = models.CharField(
        max_length=11,
        choices=AIFeedback.choices,
        default=AIFeedback.NO_FEEDBACK,
    )
    # Historia konwersacji (lista komunikatów: {role, type, payload, ts})
    conversation_history = EncryptedJSONField(null=True, blank=True)
    
    class ConversationStage(models.TextChoices):
        DIAGNOSTIC = 'diagnostic', 'Diagnostyka'
        IDENTIFICATION = 'identification', 'Identyfikacja'
        ASSISTANCE = 'assistance', 'Pomoc'
        TOOLKIT = 'toolkit', 'Toolkit'
        OPEN_CHAT = 'open_chat', 'Otwarty dialog'

    current_stage = models.CharField(
        max_length=20,
        choices=ConversationStage.choices,
        null=True,
        blank=True,
        help_text="Aktualna faza sesji.",
    )

    selected_perspective = models.CharField(
        max_length=16,
        null=True,
        blank=True,
        help_text="Wybrany ton rozmowy: analityk/mentor/pragmatyk.",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Wpis #{self.id} ({self.get_tool_type_display()})"
