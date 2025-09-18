"""Conversation services for AI-driven journal interactions."""

import json
import logging
from typing import List, Optional, Tuple, Union

from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response

from analytics.models import ActivityType
from analytics.services import log_user_activity
from gamification.services import process_activity

from tools.ai_services import get_ai_response
from tools.models import AIJournalEntry
from tools.tasks import distill_and_save_memory
from users.models import CustomUser


logger = logging.getLogger(__name__)


class AIConversationManager:
    """Coordinate the flow of an AI-assisted conversation session."""

    def __init__(self, entry: AIJournalEntry, user: CustomUser) -> None:
        self.entry = entry
        self.user = user

    def advance_session(
        self, user_reply: str
    ) -> Tuple[AIJournalEntry, Optional[Union[dict, str, Response]]]:
        """Advance the conversation based on the user's reply."""
        updated_fields: List[str] = []
        open_chat_reply: Optional[Union[dict, str, Response]] = None

        previous_perspective = getattr(self.entry, 'selected_perspective', None)
        user_reply = self._parse_perspective(user_reply)
        if getattr(self.entry, 'selected_perspective', None) != previous_perspective:
            updated_fields.append('selected_perspective')

        history = self.entry.conversation_history or []
        if not isinstance(history, list):
            history = []
        now_iso = timezone.now().isoformat()
        history.append({"role": "user", "type": "text", "payload": user_reply, "ts": now_iso})

        if not self.entry.cognitive_distortion_identified:
            stage_result = self._handle_identification_stage(user_reply, history, now_iso)
            if isinstance(stage_result, Response):
                return self.entry, stage_result
            updated_fields.extend(stage_result)
        elif not self.entry.intervention_toolkit:
            stage_result = self._handle_toolkit_composition_stage(user_reply, history, now_iso)
            if isinstance(stage_result, Response):
                return self.entry, stage_result
            updated_fields.extend(stage_result)
        else:
            stage_result = self._handle_open_chat_stage(user_reply, history, now_iso)
            if isinstance(stage_result, Response):
                return self.entry, stage_result
            open_chat_reply = stage_result

        self.entry.conversation_history = history
        if 'conversation_history' not in updated_fields:
            updated_fields.append('conversation_history')

        if updated_fields:
            self.entry.save(update_fields=updated_fields)

        return self.entry, open_chat_reply

    def _parse_perspective(self, user_reply: str) -> str:
        perspective = None
        if isinstance(user_reply, str) and user_reply.startswith('[PERSPEKTYWA:'):
            try:
                prefix, remainder = user_reply.split(']', 1)
                candidate = prefix.split(':', 1)[1].strip().lower()
                if candidate in {'mentor', 'analityk', 'pragmatyk'}:
                    perspective = candidate
                    user_reply = remainder.strip()
            except Exception:
                pass
        if perspective and getattr(self.entry, 'selected_perspective', None) != perspective:
            self.entry.selected_perspective = perspective
        return user_reply

    def _call_ai_service(
        self,
        tool_type: str,
        user_input_context,
        stage: str,
        error_message: str,
    ):
        try:
            result = get_ai_response(
                tool_type,
                user_input_context,
                self.user,
                stage=stage,
            )
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        if result is None:
            return Response({"detail": error_message}, status=status.HTTP_502_BAD_GATEWAY)
        return result

    def _handle_identification_stage(self, user_reply: str, history: list, now_iso: str):
        diag_json = self.entry.diagnostic_summary or {}
        try:
            diag_str = json.dumps(diag_json, ensure_ascii=False)
        except Exception:
            diag_str = str(diag_json)

        stage2_ident_input = (
            f"Kontekst diagnostyczny: {diag_str}\n"
            f"Odpowiedź użytkownika: {user_reply}"
        )
        ident_result = self._call_ai_service(
            self.entry.tool_type,
            stage2_ident_input,
            'stage_2_identification',
            "AI zwróciło niepoprawną odpowiedź podczas identyfikacji zniekształcenia.",
        )
        if isinstance(ident_result, Response):
            return ident_result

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
        self.entry.cognitive_distortion_identified = code[:100]

        context_for_challenge = {
            'diagnostic_summary': self.entry.diagnostic_summary,
            'user_reply': user_reply,
            'cognitive_distortion_identified': self.entry.cognitive_distortion_identified,
        }
        try:
            ctx_str = json.dumps(context_for_challenge, ensure_ascii=False)
        except Exception:
            ctx_str = str(context_for_challenge)

        challenge_result = self._call_ai_service(
            self.entry.tool_type,
            ctx_str,
            'stage_2_assistance_generation',
            "AI zwróciło niepoprawną odpowiedź przy generowaniu wyzwania.",
        )
        if isinstance(challenge_result, Response):
            return challenge_result

        self.entry.reframing_challenge_data = challenge_result
        history.append({"role": "ai", "type": "assistance", "payload": challenge_result, "ts": now_iso})
        self.entry.current_stage = AIJournalEntry.ConversationStage.ASSISTANCE

        return ['cognitive_distortion_identified', 'reframing_challenge_data', 'current_stage']

    def _handle_toolkit_composition_stage(self, user_reply: str, history: list, now_iso: str):
        if not self.entry.reframing_challenge_data:
            context_for_challenge = {
                'diagnostic_summary': self.entry.diagnostic_summary,
                'user_reply': user_reply,
                'cognitive_distortion_identified': self.entry.cognitive_distortion_identified,
            }
            try:
                ctx_str = json.dumps(context_for_challenge, ensure_ascii=False)
            except Exception:
                ctx_str = str(context_for_challenge)

            challenge_result = self._call_ai_service(
                self.entry.tool_type,
                ctx_str,
                'stage_2_assistance_generation',
                "AI zwróciło niepoprawną odpowiedź przy generowaniu wyzwania.",
            )
            if isinstance(challenge_result, Response):
                return challenge_result

            self.entry.reframing_challenge_data = challenge_result
            history.append({"role": "ai", "type": "assistance", "payload": challenge_result, "ts": now_iso})
            return ['reframing_challenge_data']

        full_context = {
            'user_input': self.entry.user_input,
            'diagnostic_summary': self.entry.diagnostic_summary,
            'cognitive_distortion_identified': self.entry.cognitive_distortion_identified,
            'reframing_challenge_data': self.entry.reframing_challenge_data,
            'user_reply': user_reply,
        }
        try:
            full_ctx_str = json.dumps(full_context, ensure_ascii=False)
        except Exception:
            full_ctx_str = str(full_context)

        toolkit_result = self._call_ai_service(
            self.entry.tool_type,
            full_ctx_str,
            'stage_3_toolkit_composition',
            "AI zwróciło niepoprawną odpowiedź przy kompozycji pakietu interwencji.",
        )
        if isinstance(toolkit_result, Response):
            return toolkit_result

        self.entry.intervention_toolkit = toolkit_result

        xp_result = process_activity(
            user=self.user,
            action_type='AI_TOOL_SESSION_COMPLETED',
            instance=self.entry,
        )
        xp_awarded = xp_result.get('xp_awarded', 0)
        log_user_activity(
            user=self.user,
            activity_type=ActivityType.AI_TOOL_SESSION_COMPLETED,
            activity_data={
                'tool_type': self.entry.tool_type,
                'entry_id': self.entry.id,
            },
            xp_earned=xp_awarded,
        )
        try:
            distill_and_save_memory.delay(self.entry.id)
        except Exception:
            pass
        history.append({"role": "ai", "type": "toolkit", "payload": toolkit_result, "ts": now_iso})

        action_map = {
            'NAVIGATOR_SPOKOJU': 'AI_TOOL_NAVIGATOR_SPOKOJU',
            'TRANSFORMATOR_ZMARTWIEN': 'AI_TOOL_TRANSFORMATOR_ZMARTWIEN',
            'TRENER_PEWNOSCI': 'AI_TOOL_TRENER_PEWNOSCI',
            'SKARBIEC_DOWODOW': 'AI_TOOL_SKARBIEC_DOWODOW',
            'KULTYWATOR_NADZIEI': 'AI_TOOL_KULTYWATOR_NADZIEI',
            'GENERATOR_PERSPEKTYW': 'AI_TOOL_GENERATOR_PERSPEKTYW',
        }
        action_type = action_map.get(self.entry.tool_type, 'AI_TOOL_GENERIC_ENTRY')
        xp_result = process_activity(
            user=self.user,
            action_type=action_type,
            instance=self.entry,
        )
        xp_awarded = xp_result.get('xp_awarded', 0)
        log_user_activity(
            user=self.user,
            activity_type=ActivityType.AI_RESPONSE_GENERATED,
            activity_data={
                'tool_type': self.entry.tool_type,
                'entry_id': self.entry.id,
                'session_id': str(self.entry.session_id),
                'stage': 'stage_3_toolkit_composition',
                'completed': True,
            },
            xp_earned=xp_awarded,
        )
        self.entry.current_stage = AIJournalEntry.ConversationStage.OPEN_CHAT

        return ['intervention_toolkit', 'current_stage']

    def _handle_open_chat_stage(self, user_reply: str, history: list, now_iso: str):
        full_context = {
            'user_input': self.entry.user_input,
            'diagnostic_summary': self.entry.diagnostic_summary,
            'cognitive_distortion_identified': self.entry.cognitive_distortion_identified,
            'reframing_challenge_data': self.entry.reframing_challenge_data,
            'intervention_toolkit': self.entry.intervention_toolkit,
            'user_reply': user_reply,
        }
        try:
            full_ctx_str = json.dumps(full_context, ensure_ascii=False)
        except Exception:
            full_ctx_str = str(full_context)

        oc_result = self._call_ai_service(
            self.entry.tool_type,
            full_ctx_str,
            'stage_4_open_chat',
            "AI zwróciło niepoprawną odpowiedź w otwartym dialogu.",
        )
        if isinstance(oc_result, Response):
            return oc_result

        reply_text = (
            oc_result
            if isinstance(oc_result, str)
            else (oc_result.get('reply') if isinstance(oc_result, dict) else str(oc_result))
        )
        history.append({"role": "ai", "type": "text", "payload": reply_text, "ts": now_iso})

        return oc_result
