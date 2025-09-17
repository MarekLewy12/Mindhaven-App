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
from .models import AIJournalEntry, AIFeedback
from .serializers import (
    AIJournalEntryCreateSerializer,
    AIJournalEntryDetailSerializer,
    AIMemoryFragmentSerializer,
)
from .tasks import distill_and_save_memory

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
            xp_awarded = process_activity(
                user=self.request.user,
                action_type=action_type,
                instance=instance,
            )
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
        xp_awarded = process_activity(
            user=self.request.user, action_type=action_type, instance=instance
        )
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

        updated_fields = []
        # Perspektywa z prefiksu [PERSPEKTYWA:...]
        perspective = None
        if isinstance(user_reply, str) and user_reply.startswith('[PERSPEKTYWA:'):
            try:
                p = user_reply.split(']', 1)[0].split(':', 1)[1].strip().lower()
                if p in {'mentor', 'analityk', 'pragmatyk'}:
                    perspective = p
                    user_reply = user_reply.split(']', 1)[1].strip()
            except Exception:
                pass
        if perspective and getattr(instance, 'selected_perspective', None) != perspective:
            instance.selected_perspective = perspective
            updated_fields.append('selected_perspective')

        # Historia konwersacji – dopisz wiadomość użytkownika
        from django.utils import timezone
        history = instance.conversation_history or []
        if not isinstance(history, list):
            history = []
        now_iso = timezone.now().isoformat()
        history.append({"role": "user", "type": "text", "payload": user_reply, "ts": now_iso})
        open_chat_reply = None

        # Etap 2: identyfikacja zniekształcenia i wygenerowanie wyzwania
        if not instance.cognitive_distortion_identified:
            diag_json = instance.diagnostic_summary or {}
            try:
                diag_str = json.dumps(diag_json, ensure_ascii=False)
            except Exception:
                diag_str = str(diag_json)

            # a) identyfikacja zniekształcenia poznawczego
            stage2_ident_input = (
                f"Kontekst diagnostyczny: {diag_str}\n"
                f"Odpowiedź użytkownika: {user_reply}"
            )
            try:
                ident_result = get_ai_response(
                    instance.tool_type,
                    stage2_ident_input,
                    request.user,
                    stage='stage_2_identification',
                )
            except Exception as e:
                return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
            if ident_result is None:
                return Response({"detail": "AI zwróciło niepoprawną odpowiedź podczas identyfikacji zniekształcenia."}, status=status.HTTP_502_BAD_GATEWAY)

            # Wyciągnij kod z identyfikacji
            code = None
            if isinstance(ident_result, dict):
                code = (
                    ident_result.get('code')
                    or ident_result.get('id')
                    or ident_result.get('name')
                    or ident_result.get('label')
                )
                if code is None and len(ident_result.values()) > 0:
                    code = next(iter(ident_result.values()))
            elif isinstance(ident_result, list) and ident_result:
                code = ident_result[0]
            elif isinstance(ident_result, str):
                code = ident_result
            else:
                code = str(ident_result)

            if not isinstance(code, str):
                code = str(code)
            instance.cognitive_distortion_identified = code[:100]
            updated_fields.append('cognitive_distortion_identified')

            # b) generacja wyzwania do przeformułowania
            context_for_challenge = {
                'diagnostic_summary': instance.diagnostic_summary,
                'user_reply': user_reply,
                'cognitive_distortion_identified': instance.cognitive_distortion_identified,
            }
            try:
                ctx_str = json.dumps(context_for_challenge, ensure_ascii=False)
            except Exception:
                ctx_str = str(context_for_challenge)

            try:
                challenge_result = get_ai_response(
                    instance.tool_type,
                    ctx_str,
                    request.user,
                    stage='stage_2_assistance_generation',
                )
            except Exception as e:
                return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
            if challenge_result is None:
                return Response({"detail": "AI zwróciło niepoprawną odpowiedź przy generowaniu wyzwania."}, status=status.HTTP_502_BAD_GATEWAY)
            instance.reframing_challenge_data = challenge_result
            updated_fields.append('reframing_challenge_data')
            # zapisz do historii jako 'assistance'
            history.append({"role": "ai", "type": "assistance", "payload": challenge_result, "ts": now_iso})
            instance.current_stage = AIJournalEntry.ConversationStage.ASSISTANCE
            updated_fields.append('current_stage')
            # ustaw aktualny etap
            instance.current_stage = AIJournalEntry.ConversationStage.ASSISTANCE
            updated_fields.append('current_stage')

        # Jeśli zidentyfikowano zniekształcenie, ale brakuje wyzwania – wygeneruj je
        elif not instance.reframing_challenge_data:
            context_for_challenge = {
                'diagnostic_summary': instance.diagnostic_summary,
                'user_reply': user_reply,
                'cognitive_distortion_identified': instance.cognitive_distortion_identified,
            }
            try:
                ctx_str = json.dumps(context_for_challenge, ensure_ascii=False)
            except Exception:
                ctx_str = str(context_for_challenge)

            try:
                challenge_result = get_ai_response(
                    instance.tool_type,
                    ctx_str,
                    request.user,
                    stage='stage_2_assistance_generation',
                )
            except Exception as e:
                return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
            if challenge_result is None:
                return Response({"detail": "AI zwróciło niepoprawną odpowiedź przy generowaniu wyzwania."}, status=status.HTTP_502_BAD_GATEWAY)
            instance.reframing_challenge_data = challenge_result
            updated_fields.append('reframing_challenge_data')
            history.append({"role": "ai", "type": "assistance", "payload": challenge_result, "ts": now_iso})

        # Etap 3: finalny pakiet interwencji
        elif not instance.intervention_toolkit:
            full_context = {
                'user_input': instance.user_input,
                'diagnostic_summary': instance.diagnostic_summary,
                'cognitive_distortion_identified': instance.cognitive_distortion_identified,
                'reframing_challenge_data': instance.reframing_challenge_data,
                'user_reply': user_reply,
            }
            try:
                full_ctx_str = json.dumps(full_context, ensure_ascii=False)
            except Exception:
                full_ctx_str = str(full_context)

            try:
                toolkit_result = get_ai_response(
                    instance.tool_type,
                    full_ctx_str,
                    request.user,
                    stage='stage_3_toolkit_composition',
                )
            except Exception as e:
                return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
            if toolkit_result is None:
                return Response({"detail": "AI zwróciło niepoprawną odpowiedź przy kompozycji pakietu interwencji."}, status=status.HTTP_502_BAD_GATEWAY)
            instance.intervention_toolkit = toolkit_result
            updated_fields.append('intervention_toolkit')

            xp_awarded = process_activity(
                user=request.user,
                action_type='AI_TOOL_SESSION_COMPLETED',
                instance=instance,
            )
            log_user_activity(
                user=request.user,
                activity_type=ActivityType.AI_TOOL_SESSION_COMPLETED,
                activity_data={
                    'tool_type': instance.tool_type,
                    'entry_id': instance.id,
                },
                xp_earned=xp_awarded,
            )
            # uruchom destylację pamięci asynchronicznie
            try:
                distill_and_save_memory.delay(instance.id)
            except Exception:
                pass
            history.append({"role": "ai", "type": "toolkit", "payload": toolkit_result, "ts": now_iso})

            # Nagródź i zaloguj ukończenie sesji
            action_map = {
                'NAVIGATOR_SPOKOJU': 'AI_TOOL_NAVIGATOR_SPOKOJU',
                'TRANSFORMATOR_ZMARTWIEN': 'AI_TOOL_TRANSFORMATOR_ZMARTWIEN',
                'TRENER_PEWNOSCI': 'AI_TOOL_TRENER_PEWNOSCI',
                'SKARBIEC_DOWODOW': 'AI_TOOL_SKARBIEC_DOWODOW',
                'KULTYWATOR_NADZIEI': 'AI_TOOL_KULTYWATOR_NADZIEI',
                'GENERATOR_PERSPEKTYW': 'AI_TOOL_GENERATOR_PERSPEKTYW',
            }
            action_type = action_map.get(instance.tool_type, 'AI_TOOL_GENERIC_ENTRY')
            xp_awarded = process_activity(
                user=request.user,
                action_type=action_type,
                instance=instance,
            )
            log_user_activity(
                user=request.user,
                activity_type=ActivityType.AI_RESPONSE_GENERATED,
                activity_data={
                    'tool_type': instance.tool_type,
                    'entry_id': instance.id,
                    'session_id': str(instance.session_id),
                    'stage': 'stage_3_toolkit_composition',
                    'completed': True,
                },
                xp_earned=xp_awarded,
            )
            # przejście do otwartego dialogu
            instance.current_stage = AIJournalEntry.ConversationStage.OPEN_CHAT
            updated_fields.append('current_stage')
        else:
            # Etap 4: otwarty dialog eksploracyjny – nie zapisujemy do modelu, zwracamy jako pole dodatkowe
            full_context = {
                'user_input': instance.user_input,
                'diagnostic_summary': instance.diagnostic_summary,
                'cognitive_distortion_identified': instance.cognitive_distortion_identified,
                'reframing_challenge_data': instance.reframing_challenge_data,
                'intervention_toolkit': instance.intervention_toolkit,
                'user_reply': user_reply,
            }
            try:
                full_ctx_str = json.dumps(full_context, ensure_ascii=False)
            except Exception:
                full_ctx_str = str(full_context)

            try:
                oc_result = get_ai_response(
                    instance.tool_type,
                    full_ctx_str,
                    request.user,
                    stage='stage_4_open_chat',
                )
            except Exception as e:
                return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
            if oc_result is None:
                return Response({"detail": "AI zwróciło niepoprawną odpowiedź w otwartym dialogu."}, status=status.HTTP_502_BAD_GATEWAY)
            open_chat_reply = oc_result
            # dopisz odpowiedź AI do historii jako tekst
            reply_text = oc_result if isinstance(oc_result, str) else (oc_result.get('reply') if isinstance(oc_result, dict) else str(oc_result))
            history.append({"role": "ai", "type": "text", "payload": reply_text, "ts": now_iso})

        # zapisz historię
        instance.conversation_history = history
        if 'conversation_history' not in updated_fields:
            updated_fields.append('conversation_history')
        if updated_fields:
            instance.save(update_fields=updated_fields)

        serializer = AIJournalEntryDetailSerializer(instance)
        data = serializer.data
        if open_chat_reply is not None:
            data['open_chat_reply'] = open_chat_reply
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

            xp_awarded = process_activity(
                user=request.user,
                action_type='AI_FEEDBACK_GIVEN',
            )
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
