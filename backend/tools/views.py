import json
import logging

from django.shortcuts import get_object_or_404
from rest_framework import mixins, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from analytics.models import ActivityType, UserActivity
from analytics.services import log_user_activity
from analytics.utils import get_user_path_code
from gamification.services import process_activity, AIServiceFactory


from .ai_services import get_ai_response
from .conversation_services import AIConversationManager
from .prompts import PATH_CHAT_SYSTEM_PROMPT, SYSTEM_PROMPTS
from .models import (
    AIJournalEntry,
    AIFeedback,
    AIMemoryFragment,
    GratitudeJournalEntry,
    MoodChoices,
    PathChatSession,
    ActionPlan,
    ActionStep,
)
from .serializers import (
    AIJournalEntryCreateSerializer,
    AIJournalEntryDetailSerializer,
    AIMemoryFragmentSerializer,
    GratitudeJournalEntrySerializer,
    PathChatSessionSerializer,
    EndChatSessionSerializer,
    SuccessVaultFragmentSerializer,
    ActionPlanCreateSerializer,
    ActionPlanDetailSerializer,
)
from .tasks import (
    distill_and_save_memory,
    create_mood_memory_fragment,
    distill_chat_session_memory,
)
from .services.success_vault import record_success, record_achievement

from django.conf import settings
from django.db import IntegrityError, transaction
from django.utils import timezone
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
        user = request.user
        data = request.data or {}
        message_text = data.get("message")

        if not message_text:
            return Response({"detail": "Pole 'message' jest wymagane."}, status=status.HTTP_400_BAD_REQUEST)

        assigned_path_code = (get_user_path_code(user) or "UNKNOWN_PATH").upper()
        if assigned_path_code == "UNKNOWN_PATH":
            return Response(
                {"detail": "Brak przypisanej ścieżki. Wybierz ścieżkę przed rozmową."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        raw_path_code = data.get("path_code")
        if raw_path_code:
            candidate = str(raw_path_code).strip().upper()
            if assigned_path_code != "UNKNOWN_PATH" and candidate != assigned_path_code:
                return Response(
                    {"detail": "Nie masz dostępu do tej ścieżki."},
                    status=status.HTTP_403_FORBIDDEN,
                )
            path_code = candidate
        else:
            path_code = assigned_path_code

        session = (
            PathChatSession.objects
            .filter(user=user, path_code=path_code, status=PathChatSession.Status.ACTIVE)
            .order_by("-created_at")
            .first()
        )

        is_new_session = session is None
        if session is None:
            try:
                with transaction.atomic():
                    session = PathChatSession.objects.create(user=user, path_code=path_code)
                    is_new_session = True
            except IntegrityError:
                session = (
                    PathChatSession.objects
                    .filter(user=user, path_code=path_code, status=PathChatSession.Status.ACTIVE)
                    .order_by("-created_at")
                    .first()
                )
                is_new_session = False

        if is_new_session:
            log_user_activity(
                user=user,
                activity_type=ActivityType.PATH_CHAT_SESSION_STARTED,
                activity_data={
                    'session_id': str(session.id),
                    'path_code': path_code,
                },
            )

        session.add_message(role='user', text=message_text)

        log_user_activity(
            user=user,
            activity_type=ActivityType.PATH_CHAT_MESSAGE_SENT,
            activity_data={
                'session_id': str(session.id),
                'path_code': path_code,
                'role': 'user',
            },
        )

        # Budujemy kontekst dla AI

        fragment_limit = getattr(settings, 'PATH_CHAT_CONTEXT_FRAGMENT_LIMIT', 10)
        fragments = list(
            AIMemoryFragment.objects.filter(user=user, path_code=path_code)
            .order_by('-is_pinned', '-importance', '-created_at')[:fragment_limit]
        )
        memory_context_block = "\n".join([f"- [{f.memory_type.lower()}] {f.summary}" for f in fragments])

        history_limit = getattr(settings, 'PATH_CHAT_CONTEXT_HISTORY_LIMIT', 12)
        history_messages = (session.messages or [])[-history_limit:]
        session_history_text = "\n".join(
            [f"{msg.get('role', 'unknown')}: {msg.get('text', '')}" for msg in history_messages]
        )

        system_prompt = PATH_CHAT_SYSTEM_PROMPT

        mode = data.get('mode', 'analyst')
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
        system_prompt = f"{system_prompt}\n\n{role_instruction}"

        context_sections = []
        if memory_context_block:
            context_sections.append("### Pamięć użytkownika\n" + memory_context_block)
        if session_history_text:
            context_sections.append("### Historia rozmowy\n" + session_history_text)

        user_prompt = "\n\n".join(context_sections + [
            "### Nowa wiadomość użytkownika",
            message_text,
            "Odpowiadaj krótko i po polsku. Na końcu dodaj jedno otwarte pytanie.",
        ])

        try:
            ai_service = AIServiceFactory.create_service("gpt")
            ai_reply = ai_service.generate_response(system_prompt, user_prompt)
        except Exception as e:
            session.save()
            return Response({"detail": f"Błąd komunikacji z AI: {e}"}, status=status.HTTP_502_BAD_GATEWAY)

        session.add_message("assistant", ai_reply)
        session.save()

        log_user_activity(
            user=user,
            activity_type=ActivityType.PATH_CHAT_MESSAGE_SENT,
            activity_data={
                'session_id': str(session.id),
                'path_code': path_code,
                'role': 'assistant',
            },
        )

        log_user_activity(
            user=user,
            activity_type=ActivityType.AI_RESPONSE_GENERATED,
            activity_data={
                'session_id': str(session.id),
                'path_code': path_code,
                'source': 'PATH_CHAT',
            },
        )

        session_payload = PathChatSessionSerializer(session).data

        return Response({
            'reply': ai_reply,
            'session_id': str(session.id),
            'session': session_payload,
            'used_fragment_ids': [f.id for f in fragments],
            'path_code': path_code,
        }, status=status.HTTP_200_OK)


class EndChatSessionView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        serializer = EndChatSessionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        session_id = serializer.validated_data['session_id']
        should_distill = serializer.validated_data['should_distill']

        session = get_object_or_404(
            PathChatSession,
            pk=session_id,
            user=request.user,
        )

        response_status = status.HTTP_200_OK
        queued_for_distillation = False

        if should_distill:
            cooldown_seconds = getattr(settings, 'PATH_CHAT_DISTILLATION_COOLDOWN_SECONDS', 300)
            cooldown = timedelta(seconds=cooldown_seconds)

            with transaction.atomic():
                session = (
                    PathChatSession.objects
                    .select_for_update()
                    .select_related('user')
                    .get(pk=session_id, user=request.user)
                )

                if session.status == PathChatSession.Status.DISTILLED:
                    payload = PathChatSessionSerializer(session).data
                    payload['distillation_queued'] = False
                    return Response({'session': payload}, status=status.HTTP_200_OK)

                now_ts = timezone.now()

                if session.status == PathChatSession.Status.CLOSED_FOR_DISTILLATION:
                    if session.distillation_requested_at:
                        elapsed = now_ts - session.distillation_requested_at
                        if elapsed < cooldown:
                            seconds_left = max(int((cooldown - elapsed).total_seconds()), 0)
                            payload = PathChatSessionSerializer(session).data
                            payload['distillation_queued'] = False
                            return Response(
                                {
                                    'session': payload,
                                    'detail': 'Destylacja niedostępna – spróbuj po upływie limitu.',
                                    'cooldown_seconds': seconds_left,
                                },
                                status=status.HTTP_429_TOO_MANY_REQUESTS,
                            )

                    session.distillation_requested_at = now_ts
                    session.save(update_fields=['distillation_requested_at'])
                    queued_for_distillation = True

                elif session.is_active():
                    session.mark_closed(PathChatSession.Status.CLOSED_FOR_DISTILLATION)
                    session.distillation_requested_at = now_ts
                    session.save(update_fields=['status', 'closed_at', 'distillation_requested_at'])
                    log_user_activity(
                        user=request.user,
                        activity_type=ActivityType.PATH_CHAT_SESSION_MARKED_FOR_DISTILLATION,
                        activity_data={'session_id': str(session.id), 'path_code': session.path_code},
                    )
                    queued_for_distillation = True

        else:  # should_distill is False
            if session.is_active():
                session.mark_closed(PathChatSession.Status.CLOSED_BY_USER)
                session.save(update_fields=['status', 'closed_at'])
                log_user_activity(
                    user=request.user,
                    activity_type=ActivityType.PATH_CHAT_SESSION_ENDED,
                    activity_data={'session_id': str(session.id), 'path_code': session.path_code},
                )

        if queued_for_distillation and session.status == PathChatSession.Status.CLOSED_FOR_DISTILLATION:
            try:
                distill_chat_session_memory.delay(str(session.id))
            except Exception as exc:
                logger.exception("Nie udało się zlecić destylacji sesji %s: %s", session.id, exc)
                response_status = status.HTTP_503_SERVICE_UNAVAILABLE
                queued_for_distillation = False

        payload = PathChatSessionSerializer(session).data
        payload['distillation_queued'] = queued_for_distillation

        response_body = {'session': payload}
        if response_status == status.HTTP_503_SERVICE_UNAVAILABLE:
            response_body['detail'] = 'Kolejka destylacji chwilowo niedostępna. Spróbuj ponownie za chwilę.'

        return Response(response_body, status=response_status)


class AIMemoryFragmentViewSet(mixins.ListModelMixin,
                              mixins.DestroyModelMixin,
                              viewsets.GenericViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AIMemoryFragmentSerializer

    def get_queryset(self):
        qs = AIMemoryFragment.objects.filter(user=self.request.user)

        path_code = self.request.query_params.get('path_code')
        if path_code:
            qs = qs.filter(path_code=path_code)

        pinned = self.request.query_params.get('pinned')
        if pinned is not None:
            pinned_value = str(pinned).lower() in {"1", "true", "t", "yes", "y"}
            qs = qs.filter(is_pinned=pinned_value)

        return qs.order_by('-is_pinned', '-importance', '-created_at')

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
        note = request.data.get('note')
        if not note or not note.strip():
            note = None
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
        xp_awarded = 0

        if award_xp:
            xp_result = process_activity(user=request.user, action_type='MOOD_CHECKIN_RECORDED')
            xp_awarded = xp_result.get('xp_awarded', 0)


        today = now().date()
        
        todays_first_checkin_activity = UserActivity.objects.filter(
            user=request.user,
            activity_type=ActivityType.MOOD_CHECKIN_RECORDED,
            created_at__date=today
        ).first()

        current_streak = 1
        # Jeśli dziś nie było jeszcze logowanego check-inu -> nowy streak
        if not todays_first_checkin_activity:
            last_checkin_activity = UserActivity.objects.filter(
                user=request.user,
                activity_type=ActivityType.MOOD_CHECKIN_RECORDED
            ).order_by('-created_at').first()
            
            yesterday = today - timedelta(days=1)
            if last_checkin_activity and last_checkin_activity.created_at.date() == yesterday:
                last_streak = (last_checkin_activity.activity_data or {}).get('streak', 1)
                current_streak = last_streak + 1
        else:
            # Jeśli to kolejny check-in tego samego dnia
            current_streak = (todays_first_checkin_activity.activity_data or {}).get('streak', 1)

        entry = AIJournalEntry.objects.create(
                user=request.user,
                tool_type=AIJournalEntry.ToolType.MOOD_COMPASS,
                user_input=note,
                session_metadata={
                    "mood": mood,
                    "source": source,
                    "cooldown_active": not award_xp, # cooldown
                    "streak": current_streak,        # streak
                },
            )

        log_user_activity(
            user=request.user,
            activity_type=ActivityType.MOOD_CHECKIN_RECORDED,
            activity_data={"mood": mood, "entry_id": entry.id, "streak": current_streak},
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
            "streak_days": current_streak,
            "micro_intervention": intervention,
            "cooldown": {
                "active": not award_xp,
                "minutes": cooldown_minutes,
                "seconds_left": seconds_left,
                "next_award_at": next_award_at,
            },
        }
        return Response(data, status=status.HTTP_201_CREATED)


class SuccessVaultViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet
):
    """
    API dla Sejfu Sukcesów.
    Pozwala na listowanie, dodawanie, usuwanie i oznaczanie sukcesów.
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SuccessVaultFragmentSerializer

    pagination_class = None  # brak paginacji

    queryset = AIMemoryFragment.objects.none()  # nadpisane w get_queryset

    def get_queryset(self):
        return AIMemoryFragment.objects.filter(
            user=self.request.user,
            memory_type__in=[
                AIMemoryFragment.MemoryType.SUCCESS,
                AIMemoryFragment.MemoryType.ACHIEVEMENT,
            ],
        ).order_by('-is_pinned', '-created_at')

    def _reward_and_log(self, *, user, fragment, action_type, activity_type):
        xp_result = process_activity(user=user, action_type=action_type, instance=fragment)
        xp_awarded = xp_result.get('xp_awarded', 0) if isinstance(xp_result, dict) else 0
        log_user_activity(
            user=user,
            activity_type=activity_type,
            activity_data={
                'fragment_id': fragment.id,
                'memory_type': fragment.memory_type,
                'source_tool': fragment.source_tool,
                'path_code': fragment.path_code,
            },
            xp_earned=xp_awarded,
        )
        return xp_awarded

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated = serializer.validated_data

        fragment, xp_awarded = record_success(
            user=request.user,
            summary=validated['summary'],
        )

        response_serializer = self.get_serializer(fragment)
        headers = self.get_success_headers(response_serializer.data)
        response_data = response_serializer.data
        response_data['xp_awarded'] = xp_awarded
        return Response(response_data, status=status.HTTP_201_CREATED, headers=headers)

    @action(detail=True, methods=['post'])
    def favorite(self, request, pk=None):
        """Oznacza wpis jako ulubiony."""
        fragment = self.get_object()
        fragment.is_pinned = True
        fragment.save(update_fields=['is_pinned'])

        xp_awarded = self._reward_and_log(
            user=request.user,
            fragment=fragment,
            action_type='SUCCESS_VAULT_FAVORITED',
            activity_type=ActivityType.SUCCESS_VAULT_FAVORITED,
        )

        data = self.get_serializer(fragment).data
        data['xp_awarded'] = xp_awarded
        return Response(data)

    @action(detail=True, methods=['post'])
    def unfavorite(self, request, pk=None):
        """Odznacza wpis jako ulubiony."""
        fragment = self.get_object()
        fragment.is_pinned = False
        fragment.save(update_fields=['is_pinned'])

        xp_awarded = self._reward_and_log(
            user=request.user,
            fragment=fragment,
            action_type='SUCCESS_VAULT_UNFAVORITED',
            activity_type=ActivityType.SUCCESS_VAULT_UNFAVORITED,
        )

        data = self.get_serializer(fragment).data
        data['xp_awarded'] = xp_awarded
        return Response(data)

    def destroy(self, request, *args, **kwargs):
        fragment = self.get_object()

        self._reward_and_log(
            user=request.user,
            fragment=fragment,
            action_type='SUCCESS_VAULT_DELETED',
            activity_type=ActivityType.SUCCESS_VAULT_DELETED,
        )

        return super().destroy(request, *args, **kwargs)

class AffirmationGeneratorView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        user_fragments = AIMemoryFragment.objects.filter(
            user=request.user,
            memory_type__in=[
                AIMemoryFragment.MemoryType.SUCCESS,
                AIMemoryFragment.MemoryType.ACHIEVEMENT,
            ],
        ).order_by('-is_pinned', '-created_at')[:7]

        fragments_count = user_fragments.count()
        if fragments_count < 3:
            return Response(
                {
                    "detail": f"Potrzebujesz co najmniej 3 sukcesów w Sejfie, żeby stworzyć zróżnicowane afirmacje. Masz obecnie {fragments_count}. Spróbuj skorzystać z innych narzędzi lub dodaj sukcesy ręcznie!",
                    "current_count": fragments_count,
                    "required_count": 3
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        today = now().date()
        last_affirmation_activity = UserActivity.objects.filter(
            user=request.user, 
            activity_type=ActivityType.AFFIRMATIONS_GENERATED
        ).order_by('-created_at').first()

        yesterday = today - timedelta(days=1)
        current_streak = 1
        if last_affirmation_activity and last_affirmation_activity.created_at.date() == yesterday:
            last_streak = (last_affirmation_activity.activity_data or {}).get('streak', 1)
            current_streak = last_streak + 1

        success_list = [f"- {frag.summary}" for frag in user_fragments]
        success_list_text = "\n".join(success_list)
        
        # Jasny user prompt z kontekstem
        context_for_ai = f"Oto moje osobiste sukcesy i osiągnięcia:\n\n{success_list_text}\n\nWygeneruj dla mnie spersonalizowane afirmacje na ich podstawie."

        try:
            system_prompt = SYSTEM_PROMPTS.get('AFFIRMATION_GENERATOR')

            ai_service = AIServiceFactory.create_service("gpt")
            ai_response_str = ai_service.generate_json_response(system_prompt, context_for_ai)
            
            # Logowanie odpowiedzi AI dla debugowania
            logger.debug(f"AI response for affirmations (user {request.user.id}): {ai_response_str[:200]}")

            response_data = json.loads(ai_response_str)
            affirmations = response_data.get('afirmacje', [])

            if not affirmations:
                raise ValueError("Brak afirmacji w odpowiedzi AI")

        except (ValueError, json.JSONDecodeError) as e:
            # Błąd, jeśli AI zwróciło coś w złym formacie
            logger.error(f"Błąd parsowania odpowiedzi AI dla afirmacji: {e}")
            return Response(
                {"detail": "Asystent AI zwrócił odpowiedź w niepoprawnym formacie. Spróbuj ponownie za chwilę."}, 
                status=status.HTTP_502_BAD_GATEWAY
            )
         
        except Exception as e:
            # Ogólny błąd serwisu AI (timeout, connection error, etc.)
            logger.error(f"Błąd komunikacji z AI dla generatora afirmacji: {e}")
            return Response(
                {"detail": "Nie udało się połączyć z asystentem AI. Sprawdź połączenie i spróbuj ponownie."}, 
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        xp_result = process_activity(user=request.user, action_type='AFFIRMATIONS_GENERATED')
        xp_awarded = xp_result.get('xp_awarded', 0)

        log_user_activity(
            user=request.user,
            activity_type=ActivityType.AFFIRMATIONS_GENERATED,
            activity_data={
                'used_fragment_ids': [f.id for f in user_fragments],
                'num_fragments_used': user_fragments.count(),
                'num_affirmations_generated': len(affirmations),
                'streak': current_streak,
            },
            xp_earned=xp_awarded,
        )

        return Response({
            'afirmacje': affirmations,
            'xp_awarded': xp_awarded,
            'streak': current_streak,
        }, status=status.HTTP_200_OK)


class ActionPlanViewSet(viewsets.ModelViewSet):
    """
    Generator kroków działania z wykorzystaniem AI
    """
    queryset = ActionPlan.objects.all()
    serializer_class = ActionPlanDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None  # brak paginacji

    def get_queryset(self):
        return ActionPlan.objects.filter(user=self.request.user)

    def create(self, request, *args, **kwargs):
        create_serializer = ActionPlanCreateSerializer(data=request.data)
        create_serializer.is_valid(raise_exception=True)
        
        goal = create_serializer.validated_data['goal']
        title = create_serializer.validated_data['title']

        try:
            # Komunikacja z AI w celu wygenerowania kroków
            prompt = SYSTEM_PROMPTS.get('ACTION_PLAN_GENERATOR')
            ai_service = AIServiceFactory.create_service("gpt")
            response_str = ai_service.generate_json_response(prompt, goal)
            
            # Przetworzenie odpowiedzi AI
            response_data = json.loads(response_str)
            ai_generated_steps = response_data.get('steps', [])

            if not ai_generated_steps or not isinstance(ai_generated_steps, list):
                raise ValueError("AI nie zwróciło poprawnej listy kroków.")

        except (json.JSONDecodeError, ValueError) as e:
            logger.error(f"Błąd przetwarzania odpowiedzi AI dla planu działania: {e}")
            return Response({"detail": "Otrzymano nieprawidłowy format odpowiedzi od AI."}, status=status.HTTP_502_BAD_GATEWAY)
        except Exception as e:
            logger.error(f"Błąd wywołania AI podczas tworzenia planu działania: {e}")
            return Response({"detail": "Wystąpił błąd podczas komunikacji z serwisem AI."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        # Zapis planu i kroków do bazy danych
        with transaction.atomic():
            action_plan = ActionPlan.objects.create(user=request.user, title=title, goal=goal)
            for i, step_content in enumerate(ai_generated_steps):
                ActionStep.objects.create(plan=action_plan, content=step_content, order=i)
        
        # Grywalizacja i Analityka
        xp_result = process_activity(user=request.user, action_type='ACTION_PLAN_CREATED')
        xp_awarded = xp_result.get('xp_awarded', 0)
        log_user_activity(
            user=request.user,
            activity_type=ActivityType.ACTION_PLAN_CREATED,
            activity_data={'plan_id': action_plan.id, 'title': action_plan.title},
            xp_earned=xp_awarded
        )

        # Zwrócenie nowo utworzonego planu
        detail_serializer = self.get_serializer(action_plan)
        return Response(detail_serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='steps/(?P<step_pk>[^/.]+)/complete')
    def complete_step(self, request, pk=None, step_pk=None):
        """
        Oznacza krok w planie jako ukończony.
        Zabezpieczone transakcją atomową i blokadą wierszy, aby uniknąć race conditions.
        """
        try:
            with transaction.atomic():
                action_plan = ActionPlan.objects.select_for_update().get(pk=pk, user=request.user)
                step = ActionStep.objects.select_for_update().get(pk=step_pk, plan=action_plan)

                if step.is_done:
                    serializer = self.get_serializer(action_plan)
                    return Response(serializer.data, status=status.HTTP_200_OK)

                step.is_done = True
                step.done_at = timezone.now()
                step.save(update_fields=['is_done', 'done_at'])

                achievement_summary = f"Ukończono krok: {step.content[:60]}" + ("..." if len(step.content) > 60 else "")
                try:
                    record_achievement(
                        user=request.user,
                        summary=achievement_summary,
                        source_tool='GENERATOR_KROKOW',
                        path_code=get_user_path_code(request.user),
                        payload={
                            'plan_id': action_plan.id,
                            'plan_title': action_plan.title,
                            'step_id': step.id,
                            'step_content': step.content
                        },
                        log_activity=False
                    )
                except Exception as e:
                    logger.error(f"Nie udało się zapisać osiągnięcia do Sejfu dla kroku {step.id}: {e}")

                xp_result = process_activity(user=request.user, action_type='ACTION_STEP_COMPLETED')
                xp_awarded = xp_result.get('xp_awarded', 0)
                log_user_activity(
                    user=request.user,
                    activity_type=ActivityType.ACTION_STEP_COMPLETED,
                    activity_data={'plan_id': action_plan.id, 'step_id': step.id},
                    xp_earned=xp_awarded
                )

                all_steps_done = not action_plan.steps.filter(is_done=False).exists()
                if all_steps_done and action_plan.status == ActionPlan.Status.ACTIVE:
                    action_plan.status = ActionPlan.Status.COMPLETED
                    action_plan.save(update_fields=['status'])

                    steps_count = action_plan.steps.count()
                    activity_data_plan = {
                        'plan_id': action_plan.id,
                        'title': action_plan.title,
                        'total_steps': steps_count
                    }

                    xp_result_plan = process_activity(
                        user=request.user, 
                        action_type='ACTION_PLAN_COMPLETED',
                        activity_data=activity_data_plan 
                    )
                    xp_awarded_plan = xp_result_plan.get('xp_awarded', 0)

                    log_user_activity(
                        user=request.user,
                        activity_type=ActivityType.ACTION_PLAN_COMPLETED,
                        activity_data=activity_data_plan,
                        xp_earned=xp_awarded_plan
                    )

            action_plan.refresh_from_db()
            serializer = self.get_serializer(action_plan)
            return Response(serializer.data, status=status.HTTP_200_OK)

        except (ActionPlan.DoesNotExist, ActionStep.DoesNotExist):
            return Response({"detail": "Nie znaleziono planu lub kroku."}, status=status.HTTP_404_NOT_FOUND)