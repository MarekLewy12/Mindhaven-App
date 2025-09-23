import json
import logging

from rest_framework import mixins, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from analytics.models import ActivityType
from analytics.services import log_user_activity
from gamification.services import process_activity

from .ai_services import get_ai_response
from .conversation_services import AIConversationManager
from .models import AIJournalEntry, AIFeedback, GratitudeJournalEntry, MoodChoices
from .serializers import (
    AIJournalEntryCreateSerializer,
    AIJournalEntryDetailSerializer,
    AIMemoryFragmentSerializer,
    GratitudeJournalEntrySerializer,
)
from .tasks import distill_and_save_memory, create_mood_memory_fragment

from django.conf import settings
from django.utils.timezone import now
from datetime import timedelta

# Narzędzia jednostrzałowe (bez inicjowania sesji)
logger = logging.getLogger(__name__)

ONE_SHOT_TOOLS = {
    AIJournalEntry.ToolType.TRANSFORMATOR_ZMARTWIEN,
    AIJournalEntry.ToolType.SKARBIEC_DOWODOW,
    AIJournalEntry.ToolType.GENERATOR_PERSPEKTYW,
}

class AIJournalEntryViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return AIJournalEntry.objects.filter(user=self.request.user).order_by('-created_at')

    def get_serializer_class(self):
        if getattr(self, 'action', None) == 'create':
            return AIJournalEntryCreateSerializer
        return AIJournalEntryDetailSerializer

    def create(self, request, *args, **kwargs):
        # a) walidacja
        create_serializer = self.get_serializer(data=request.data)
        create_serializer.is_valid(raise_exception=True)

        tool_type = create_serializer.validated_data.get('tool_type')
        user_input = create_serializer.validated_data.get('user_input')

        # Narzędzia jednostrzałowe – bez sesji
        if tool_type in ONE_SHOT_TOOLS:
            try:
                result = get_ai_response(tool_type, user_input, self.request.user, stage='main')
            except Exception as e:
                return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
            if result is None:
                return Response({"detail": "AI zwróciło niepoprawną lub pustą odpowiedź."}, status=status.HTTP_502_BAD_GATEWAY)

            session_metadata = create_serializer.validated_data.get('session_metadata')
            instance = AIJournalEntry.objects.create(
                user=self.request.user,
                tool_type=tool_type,
                user_input=user_input,
                session_metadata=session_metadata,
                intervention_toolkit=result,
                current_stage=AIJournalEntry.ConversationStage.TOOLKIT,
            )
            try:
                distill_and_save_memory.delay(instance.id)
            except Exception:
                pass

            # Grywalizacja i analityka dla zakończonego użycia
            action_map = {
                'NAVIGATOR_SPOKOJU': 'AI_TOOL_NAVIGATOR_SPOKOJU',
                'TRANSFORMATOR_ZMARTWIEN': 'AI_TOOL_TRANSFORMATOR_ZMARTWIEN',
                'TRENER_PEWNOSCI': 'AI_TOOL_TRENER_PEWNOSCI',
                'SKARBIEC_DOWODOW': 'AI_TOOL_SKARBIEC_DOWODOW',
                'KULTYWATOR_NADZIEI': 'AI_TOOL_KULTYWATOR_NADZIEI',
                'GENERATOR_PERSPEKTYW': 'AI_TOOL_GENERATOR_PERSPEKTYW',
            }
            action_type = action_map.get(tool_type, 'AI_TOOL_GENERIC_ENTRY')
            xp_result = process_activity(
                user=self.request.user,
                action_type=action_type,
                instance=instance,
            )
            xp_awarded = xp_result.get('xp_awarded', 0)
            log_user_activity(
                user=self.request.user,
                activity_type=ActivityType.AI_RESPONSE_GENERATED,
                activity_data={
                    'tool_type': tool_type,
                    'session_mode': 'one_shot',
                    'entry_id': instance.id,
                    'stage': 'main',
                },
                xp_earned=xp_awarded,
            )

            detail_serializer = AIJournalEntryDetailSerializer(instance)
            headers = self.get_success_headers(detail_serializer.data)
            return Response(detail_serializer.data, status=status.HTTP_201_CREATED, headers=headers)

        # b) utworzenie sesji (tylko user, tool_type, user_input)
        instance = create_serializer.save(
            user=self.request.user,
            session_metadata=create_serializer.validated_data.get('session_metadata'),
        )

        # c) pierwszy etap: pytanie diagnostyczne od AI
        stage1_input = {
            'user_input': user_input,
        }
        try:
            stage1_response = get_ai_response(
                tool_type,
                json.dumps(stage1_input, ensure_ascii=False),
                self.request.user,
                stage='stage_1_diagnostic',
            )
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        if stage1_response is None:
            return Response({"detail": "AI zwróciło niepoprawną lub pustą odpowiedź na etapie diagnostyki."}, status=status.HTTP_502_BAD_GATEWAY)
        # d) zapis wyniku do diagnostic_summary + inicjacja historii i etapu
        instance.diagnostic_summary = stage1_response
        # historia
        history = instance.conversation_history or []
        if not isinstance(history, list):
            history = []
        from django.utils import timezone
        now_iso = timezone.now().isoformat()
        history.append({"role": "user", "type": "text", "payload": user_input, "ts": now_iso})
        history.append({"role": "ai", "type": "diagnostic", "payload": stage1_response, "ts": now_iso})
        # pytanie od AI jeśli dostępne
        try:
            if isinstance(stage1_response, dict):
                q = stage1_response.get('pytanie_diagnostyczne') or stage1_response.get('pytanie') or stage1_response.get('question')
            else:
                q = None
        except Exception:
            q = None
        if q:
            history.append({"role": "ai", "type": "text", "payload": q, "ts": now_iso})
        instance.conversation_history = history
        instance.current_stage = AIJournalEntry.ConversationStage.IDENTIFICATION
        instance.save(update_fields=['diagnostic_summary', 'conversation_history', 'current_stage'])

        # Logika grywalizacji i analityki
        action_map = {
            'NAVIGATOR_SPOKOJU': 'AI_TOOL_NAVIGATOR_SPOKOJU',
            'TRANSFORMATOR_ZMARTWIEN': 'AI_TOOL_TRANSFORMATOR_ZMARTWIEN',
            'TRENER_PEWNOSCI': 'AI_TOOL_TRENER_PEWNOSCI',
            'SKARBIEC_DOWODOW': 'AI_TOOL_SKARBIEC_DOWODOW',
            'KULTYWATOR_NADZIEI': 'AI_TOOL_KULTYWATOR_NADZIEI',
            'GENERATOR_PERSPEKTYW': 'AI_TOOL_GENERATOR_PERSPEKTYW',
        }
        action_type = action_map.get(tool_type, 'AI_TOOL_GENERIC_ENTRY')
        xp_result = process_activity(
            user=self.request.user, action_type=action_type, instance=instance
        )
        xp_awarded = xp_result.get('xp_awarded', 0)
        log_user_activity(
            user=self.request.user,
            activity_type=ActivityType.AI_RESPONSE_GENERATED,
            activity_data={
                'tool_type': tool_type,
                'entry_id': instance.id,
                'session_id': str(instance.session_id),
                'stage': 'stage_1_diagnostic',
            },
            xp_earned=xp_awarded,
        )

        detail_serializer = AIJournalEntryDetailSerializer(instance)
        headers = self.get_success_headers(detail_serializer.data)
        return Response(detail_serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    @action(detail=True, methods=['post'])
    def respond(self, request, *args, **kwargs):
        """
        Obsługuje dalsze etapy rozmowy dla istniejącej sesji AIJournalEntry.
        Oczekuje JSON: { "response": "..." }
        """
        instance = self.get_object()
        user_reply = (request.data or {}).get('response')
        if not user_reply:
            return Response({"detail": "Pole 'response' jest wymagane."}, status=status.HTTP_400_BAD_REQUEST)

        manager = AIConversationManager(entry=instance, user=request.user)
        entry, stage_output = manager.advance_session(user_reply)
        if isinstance(stage_output, Response):
            return stage_output

        serializer = AIJournalEntryDetailSerializer(entry)
        data = serializer.data
        if stage_output is not None:
            data['open_chat_reply'] = stage_output
        return Response(data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'])
    def complete_session(self, request, *args, **kwargs):
        instance = self.get_object()
        payload = request.data or {}

        metadata_update = payload.get('session_metadata_update')
        if metadata_update is not None and not isinstance(metadata_update, dict):
            return Response({"detail": "Pole 'session_metadata_update' musi być obiektem JSON."}, status=status.HTTP_400_BAD_REQUEST)

        feedback = payload.get('session_feedback')
        if feedback is not None and feedback not in AIFeedback.values:
            return Response(
                {"detail": "Pole 'session_feedback' zawiera nieobsługiwaną wartość."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        fields_to_update = []

        if metadata_update:
            current_metadata = instance.session_metadata or {}
            if not isinstance(current_metadata, dict):
                current_metadata = {}
            merged_metadata = current_metadata.copy()
            merged_metadata.update(metadata_update)
            if merged_metadata != current_metadata:
                instance.session_metadata = merged_metadata
                fields_to_update.append('session_metadata')

        if feedback is not None and feedback != getattr(instance, 'session_feedback', None):
            instance.session_feedback = feedback
            fields_to_update.append('session_feedback')

            xp_result = process_activity(
                user=request.user,
                action_type='AI_FEEDBACK_GIVEN',
            )
            xp_awarded = xp_result.get('xp_awarded', 0)
            log_user_activity(
                user=request.user,
                activity_type=ActivityType.AI_FEEDBACK_GIVEN,
                activity_data={
                    'entry_id': instance.id,
                    'feedback': feedback,
                },
                xp_earned=xp_awarded,
            )

        logger.info(
            "AIJournalEntry complete_session update: entry_id=%s user_id=%s metadata_update=%s session_feedback=%s",
            instance.id,
            getattr(request.user, 'id', None),
            metadata_update,
            feedback,
        )

        if fields_to_update:
            instance.save(update_fields=fields_to_update)

        detail_serializer = AIJournalEntryDetailSerializer(instance)
        return Response(detail_serializer.data, status=status.HTTP_200_OK)


class PathChatView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        """
        Główny czat dla ścieżki – wstrzykuje 5–10 najnowszych fragmentów pamięci jako kontekst.
        """
        message = (request.data or {}).get('message')
        path_code = (request.data or {}).get('path_code')
        if not message:
            return Response({"detail": "Pole 'message' jest wymagane."}, status=status.HTTP_400_BAD_REQUEST)

        # Ustal path_code z wyboru użytkownika jeśli nie podano
        if not path_code:
            try:
                from onboarding.models import UserPathSelection
                sel = UserPathSelection.objects.filter(user=request.user).select_related('path').first()
                path_code = sel.path.code_name if sel and sel.path else None
            except Exception:
                path_code = None
        path_code = path_code or 'UNKNOWN_PATH'

        # Pobierz fragmenty pamięci
        from .models import AIMemoryFragment
        fragments = list(
            AIMemoryFragment.objects.filter(user=request.user, path_code=path_code)
            .order_by('-created_at')[:10]
        )
        used_ids = [f.id for f in fragments]
        context_lines = []
        for f in fragments:
            try:
                label = f.memory_type.lower()
                context_lines.append(f"- [{label}] {f.summary}")
            except Exception:
                continue
        context_block = "\n".join(context_lines)

        # Przygotuj prompty
        from .prompts import PATH_CHAT_SYSTEM_PROMPT
        # Tryb rozmowy (domyślnie: analityk)
        mode = (request.data or {}).get('mode') or 'analyst'
        mode_map = {
            'analyst': (
                "Twoja obecna rola to 'Analityk'. Bądź rzeczowy, opieraj się na faktach i logice,"
                " zadawaj precyzyjne pytania diagnostyczne i pomagaj doprecyzować problem."
            ),
            'mentor': (
                "Twoja obecna rola to 'Mentor'. Bądź empatyczny i wspierający, normalizuj uczucia"
                " użytkownika i stosuj ciepły, walidujący język."
            ),
            'pragmatist': (
                "Twoja obecna rola to 'Pragmatyk'. Skup się na działaniu, proponuj małe, konkretne kroki,"
                " używaj zwięzłego, motywującego języka."
            ),
        }
        role_instruction = mode_map.get(str(mode).lower().strip(), mode_map['analyst'])

        system_prompt = PATH_CHAT_SYSTEM_PROMPT
        if role_instruction:
            system_prompt += "\n\n" + role_instruction
        if context_block:
            system_prompt += "\n\nKontekst z pamięci użytkownika (ostatnie wpisy):\n" + context_block
        user_prompt = message

        # Wybór modelu AI
        from gamification.services import AIServiceFactory
        preference = getattr(getattr(request.user, "profile", None), "ai_model_preference", None)
        alias = {"gpt-4o": "gpt", "deepseek": "deepseek", "claude-3-sonnet": "claude"}.get(preference, "gpt")
        ai_service = AIServiceFactory.create_service(alias)
        try:
            reply = ai_service.generate_response(system_prompt, user_prompt)
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_502_BAD_GATEWAY)

        return Response({
            'reply': reply,
            'used_fragment_ids': used_ids,
            'path_code': path_code,
        }, status=status.HTTP_200_OK)


class AIMemoryFragmentViewSet(mixins.ListModelMixin,
                              mixins.DestroyModelMixin,
                              viewsets.GenericViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AIMemoryFragmentSerializer

    def get_queryset(self):
        qs = self.request.user.ai_memory_fragments.all().order_by('-created_at')
        path = self.request.query_params.get('path')
        pinned = self.request.query_params.get('pinned')
        try:
            limit = int(self.request.query_params.get('limit') or 0)
        except Exception:
            limit = 0
        if path:
            qs = qs.filter(path_code=path)
        if pinned is not None:
            if pinned.lower() in ('1', 'true', 'yes'):
                qs = qs.filter(is_pinned=True)
            if pinned.lower() in ('0', 'false', 'no'):
                qs = qs.filter(is_pinned=False)
        if limit and limit > 0:
            qs = qs[:limit]
        return qs

    @action(detail=True, methods=['post'])
    def pin(self, request, pk=None):
        fragment = self.get_object()
        fragment.is_pinned = True
        fragment.save(update_fields=['is_pinned'])
        return Response(self.get_serializer(fragment).data)

    @action(detail=True, methods=['post'])
    def unpin(self, request, pk=None):
        fragment = self.get_object()
        fragment.is_pinned = False
        fragment.save(update_fields=['is_pinned'])
        return Response(self.get_serializer(fragment).data)

    @action(detail=False, methods=['post'])
    def clear_all(self, request):
        qs = self.request.user.ai_memory_fragments.all()
        deleted, _ = qs.delete()
        return Response({'deleted': deleted})

class GratitudeJournalEntryViewSet(viewsets.ModelViewSet):
    serializer_class = GratitudeJournalEntrySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return GratitudeJournalEntry.objects.filter(user=self.request.user).order_by('-created_at')

    def perform_create(self, serializer):
        instance = serializer.save(user=self.request.user)

        try:
            ai_response = get_ai_response(
                tool_type='GRATITUDE_JOURNAL_HELPER',
                user_input=instance.content,
                user=self.request.user,
                stage='main',
            )
            response_payload = None
            if isinstance(ai_response, dict):
                response_payload = ai_response
            elif isinstance(ai_response, str):
                try:
                    response_payload = json.loads(ai_response)
                except json.JSONDecodeError:
                    response_payload = None
            if isinstance(response_payload, dict):
                question = response_payload.get('question')
                if question:
                    instance.ai_question = question
                    instance.save(update_fields=['ai_question'])
        except Exception:
            logger.exception('Nie udało się pobrać pytania AI dla wpisu wdzięczności %s', instance.id)

        xp_result = process_activity(
            user=self.request.user,
            action_type='GRATITUDE_JOURNAL_ENTRY_CREATED',
            instance=instance,
        )
        xp_awarded = xp_result.get('xp_awarded', 0) if isinstance(xp_result, dict) else 0

        log_user_activity(
            user=self.request.user,
            activity_type=ActivityType.GRATITUDE_JOURNAL_ENTRY_CREATED,
            activity_data={
                'entry_id': instance.id,
                'ai_question_generated': bool(instance.ai_question),
            },
            xp_earned=xp_awarded,
        )

    @action(detail=True, methods=['post'])
    def answer_question(self, request, *args, **kwargs):
        instance = self.get_object()
        user_response = (request.data or {}).get('response')
        if not user_response:
            return Response({"detail": "Pole 'response' jest wymagane."}, status=status.HTTP_400_BAD_REQUEST)

        had_response = bool(instance.user_response_to_ai)
        instance.user_response_to_ai = user_response
        instance.save(update_fields=['user_response_to_ai'])

        xp_awarded = 0
        if not had_response:
            xp_result = process_activity(
                user=request.user,
                action_type='GRATITUDE_JOURNAL_ANSWER_RECORDED',
                instance=instance,
            )
            xp_awarded = xp_result.get('xp_awarded', 0) if isinstance(xp_result, dict) else 0

        log_user_activity(
            user=request.user,
            activity_type=ActivityType.GRATITUDE_JOURNAL_ANSWER_RECORDED,
            activity_data={
                'entry_id': instance.id,
                'is_update': had_response,
            },
            xp_earned=xp_awarded,
        )

        serializer = self.get_serializer(instance)
        return Response(serializer.data, status=status.HTTP_200_OK)


class MoodCheckinView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        mood = request.data.get('mood')
        note = request.data.get('note', '')
        source = request.data.get('source', 'unknown')

        if not mood:
            return Response({"detail": "Pole 'mood' jest wymagane."}, status=status.HTTP_400_BAD_REQUEST)
        if mood not in MoodChoices.values:
            return Response({"detail": f"Nieprawidłowa wartość nastroju. Dostępne: {', '.join(MoodChoices.values)}"},
                            status=status.HTTP_400_BAD_REQUEST)

        cooldown_minutes = getattr(settings, 'MOOD_CHECKIN_COOLDOWN_MINUTES', 60)
        window_start = now() - timedelta(minutes=cooldown_minutes)

        last_entry_in_window = AIJournalEntry.objects.filter(
            user=request.user,
            tool_type=AIJournalEntry.ToolType.MOOD_COMPASS,
            created_at__gte=window_start
        ).order_by("-created_at").first()

        award_xp = last_entry_in_window is None

        entry = AIJournalEntry.objects.create(
            user=request.user,
            tool_type=AIJournalEntry.ToolType.MOOD_COMPASS,
            user_input=note,
            session_metadata={
                "mood": mood,
                "source": source,
                "cooldown_minutes": cooldown_minutes,
                "cooldown_active": not award_xp,
            },
        )

        xp_awarded = 0
        if award_xp:
            xp_result = process_activity(user=request.user, action_type='MOOD_CHECKIN_RECORDED')
            xp_awarded = xp_result.get('xp_awarded', 0)

        log_user_activity(
            user=request.user,
            activity_type=ActivityType.MOOD_CHECKIN_RECORDED,
            activity_data={"mood": mood, "entry_id": entry.id, "is_update": not award_xp},
            xp_earned=xp_awarded,
        )

        create_mood_memory_fragment.delay(entry.id)

        # mikro-interwencja
        if mood in [MoodChoices.LOW, MoodChoices.BAD]:
            intervention = {"type": "breath_60s", "text": "Widzę, że to trudniejszy moment. Zróbmy 60 s oddechu?"}
        elif mood == MoodChoices.OK:
            intervention = {"type": "question", "text": "Co sprawia, że jest 'OK', a nie lepiej/gorzej?"}
        else:
            intervention = {"type": "suggestion", "text": "Super! Warto zapisać to w Sejfie Sukcesów."}

        seconds_left = 0
        next_award_at = None
        if not award_xp and last_entry_in_window:
            next_award_at_dt = last_entry_in_window.created_at + timedelta(minutes=cooldown_minutes)
            seconds_left = max(0, int((next_award_at_dt - now()).total_seconds()))
            next_award_at = next_award_at_dt.isoformat()

        data = {
            "entry_id": entry.id,
            "xp_awarded": xp_awarded,
            "streak_days": 1,  # TODO: realny streak
            "micro_intervention": intervention,
            "cooldown": {
                "active": not award_xp,
                "minutes": cooldown_minutes,
                "seconds_left": seconds_left,
                "next_award_at": next_award_at,
            },
        }
        return Response(data, status=status.HTTP_201_CREATED)
