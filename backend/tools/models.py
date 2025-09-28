import uuid
from django.db import models
from users.models import CustomUser
from encrypted_fields.fields import EncryptedTextField, EncryptedCharField, EncryptedJSONField
from django.conf import settings
from django.utils import timezone

class MoodChoices(models.TextChoices):
    GREAT = 'GREAT', 'Świetnie'
    GOOD = 'GOOD', 'Dobrze'
    OK = 'OK', 'Średnio'
    LOW = 'LOW', 'Kiepsko'
    BAD = 'BAD', 'Źle'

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
        MOOD_COMPASS = 'MOOD_COMPASS', 'Kompas Nastroju'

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
    user_input = EncryptedTextField(null=True, blank=True)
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
    session_metadata = models.JSONField(
        null=True,
        blank=True,
        help_text="Przechowuje dane kontekstowe sesji, np. ocenę przed/po.",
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


class AIMemoryFragment(models.Model):
    class MemoryType(models.TextChoices):
        INSIGHT = 'INSIGHT', 'Insight'
        WORRY = 'WORRY', 'Zmartwienie'
        MANTRA = 'MANTRA', 'Mantra'
        MOOD_LOG = 'MOOD_LOG', 'Zapis nastroju'
        # --- Sejf sukcesów ---
        SUCCESS = 'SUCCESS', 'Sukces'
        ACHIEVEMENT = 'ACHIEVEMENT', 'Osiągnięcie (automatyczne)'

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='ai_memory_fragments')
    path_code = models.CharField(max_length=50, help_text="Kod ścieżki, np. OAZA_SPOKOJU")
    source_tool = models.CharField(max_length=64, help_text="Źródło fragmentu, np. NAVIGATOR_SPOKOJU")
    memory_type = models.CharField(max_length=16, choices=MemoryType.choices)
    summary = EncryptedTextField(help_text="Zwięzłe podsumowanie (do ~20 słów)")
    payload = EncryptedJSONField(null=True, blank=True, help_text="Ustrukturyzowany destylat: {tags, context, details}")
    importance = models.FloatField(default=0.5)
    is_pinned = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'path_code', '-created_at']),
        ]

    def __str__(self):
        return f"{self.user_id}@{self.path_code}:{self.memory_type} — {self.summary[:30]}"



class GratitudeJournalEntry(models.Model):
    user = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='gratitude_entries',
    )
    content = EncryptedTextField(
        help_text="Treść wpisu dodanego przez użytkownika.",
    )
    ai_question = EncryptedCharField(
        max_length=512,
        null=True,
        blank=True,
        help_text="Pytanie od AI towarzyszące wpisowi.",
    )
    user_response_to_ai = EncryptedTextField(
        null=True,
        blank=True,
        help_text="Opcjonalna odpowiedź użytkownika na pytanie AI.",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Wpis dziennika wdzięczności'
        verbose_name_plural = 'Wpisy dziennika wdzięczności'

    def __str__(self):
        return f"{self.user_id}: Gratitude entry #{self.id}"

class PathChatSession(models.Model):
    class Status(models.TextChoices):
        ACTIVE = 'ACTIVE', 'Aktywna'
        CLOSED_BY_USER = 'CLOSED_BY_USER', 'Zamknięta przez użytkownika'
        CLOSED_FOR_DISTILLATION = 'CLOSED_FOR_DISTILLATION', 'Zamknięta do destylacji'
        DISTILLED = 'DISTILLED', 'Wydestylowana'
        CLOSED_INACTIVE = 'CLOSED_INACTIVE', 'Zamknięta z powodu braku aktywności'

    MAX_MESSAGE_HISTORY = 200

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='path_chat_sessions')
    path_code = models.CharField(max_length=64, db_index=True)

    messages = EncryptedJSONField(default=list)
    status = models.CharField(max_length=32, choices=Status.choices, default=Status.ACTIVE)
    created_at = models.DateTimeField(auto_now_add=True)
    last_updated_at = models.DateTimeField(auto_now=True)
    closed_at = models.DateTimeField(null=True, blank=True)
    distillation_requested_at = models.DateTimeField(null=True, blank=True)
    distilled_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'path_code', 'status']),
            models.Index(fields=['created_at']),
            models.Index(fields=['last_updated_at']),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'path_code'],
                condition=models.Q(status='ACTIVE'),
                name='uniq_active_session_per_user_path',
            ),
        ]
        verbose_name = 'Sesja czatu ścieżki'
        verbose_name_plural = 'Sesje czatu ścieżki'

    def add_message(self, role: str, text: str, ts=None, max_len=None):
        ts = ts or timezone.now().isoformat()
        if max_len is None:
            max_len = self.MAX_MESSAGE_HISTORY

        existing = self.messages or []
        if not isinstance(existing, list):
            existing = list(existing)

        entry = {
            'role': role,
            'text': text,
            'ts': ts,
        }
        existing.append(entry)

        if max_len is not None and len(existing) > max_len:
            existing = existing[-max_len:]

        self.messages = existing

    def mark_closed(self, status: str):
        if status not in {
            self.Status.CLOSED_BY_USER,
            self.Status.CLOSED_FOR_DISTILLATION,
            self.Status.CLOSED_INACTIVE,
        }:
            raise ValueError(f"Unsupported close status: {status}")

        if self.status != status and not self.is_active():
            raise ValueError(f"Cannot change session status from {self.status} to {status}")

        self.status = status
        now_ts = timezone.now()
        self.closed_at = self.closed_at or now_ts
        if status == self.Status.CLOSED_FOR_DISTILLATION:
            self.distillation_requested_at = self.distillation_requested_at or now_ts

    def mark_distilled(self):
        self.status = self.Status.DISTILLED
        self.distilled_at = self.distilled_at or timezone.now()

    def is_active(self) -> bool:
        return self.status == self.Status.ACTIVE


class ActionPlan(models.Model):
    class Status(models.TextChoices):
        ACTIVE = 'ACTIVE', 'Aktywny'
        COMPLETED = 'COMPLETED', 'Zakończony'
        ARCHIVED = 'ARCHIVED', 'Zarchiwizowany'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="action_plans"
    )
    title = models.CharField(max_length=120)
    goal = models.TextField(blank=True)

    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.ACTIVE
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Plan Działania"
        verbose_name_plural = "Plany Działania"

    def __str__(self):
        return f"{self.title} ({self.user})"


class ActionStep(models.Model):
    plan = models.ForeignKey(
        ActionPlan, on_delete=models.CASCADE, related_name="steps"
    )
    content = models.TextField()
    is_done = models.BooleanField(default=False)
    done_at = models.DateTimeField(null=True, blank=True)
    order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order", "id"]

    def mark_done(self):
        if not self.is_done:
            self.is_done = True
            self.done_at = timezone.now()