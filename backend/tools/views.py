import json
from rest_framework import permissions, viewsets, status
from .models import AIJournalEntry
from .serializers import (
    AIJournalEntryCreateSerializer,
    AIJournalEntryDetailSerializer,
)
from .ai_services import get_ai_response
from gamification.services import process_activity
from analytics.services import log_user_activity
from analytics.models import ActivityType
from rest_framework.response import Response
from rest_framework.decorators import action

# Narzędzia jednostrzałowe (bez inicjowania sesji)
ONE_SHOT_TOOLS = {
    AIJournalEntry.ToolType.TRANSFORMATOR_ZMARTWIEN,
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
                # Przekazujemy tymczasową instancję tylko do obliczenia bonusu za długość user_input
                instance=AIJournalEntry(user=self.request.user, tool_type=tool_type, user_input=user_input),
            )
            log_user_activity(
                user=self.request.user,
                activity_type=ActivityType.AI_RESPONSE_GENERATED,
                activity_data={
                    'tool_type': tool_type,
                    'session_mode': 'one_shot',
                    'stage': 'main',
                },
                xp_earned=xp_awarded,
            )

            return Response({
                'tool_type': tool_type,
                'mode': 'one_shot',
                'result': result,
            }, status=status.HTTP_200_OK)

        # b) utworzenie sesji (tylko user, tool_type, user_input)
        instance = create_serializer.save(user=self.request.user)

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
        # d) zapis wyniku do diagnostic_summary
        instance.diagnostic_summary = stage1_response
        instance.save(update_fields=['diagnostic_summary'])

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
                    stage='stage_2_challenge_generation',
                )
            except Exception as e:
                return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
            if challenge_result is None:
                return Response({"detail": "AI zwróciło niepoprawną odpowiedź przy generowaniu wyzwania."}, status=status.HTTP_502_BAD_GATEWAY)
            instance.reframing_challenge_data = challenge_result
            updated_fields.append('reframing_challenge_data')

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
                    stage='stage_2_challenge_generation',
                )
            except Exception as e:
                return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
            if challenge_result is None:
                return Response({"detail": "AI zwróciło niepoprawną odpowiedź przy generowaniu wyzwania."}, status=status.HTTP_502_BAD_GATEWAY)
            instance.reframing_challenge_data = challenge_result
            updated_fields.append('reframing_challenge_data')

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

        if updated_fields:
            instance.save(update_fields=updated_fields)

        serializer = AIJournalEntryDetailSerializer(instance)
        data = serializer.data
        if open_chat_reply is not None:
            data['open_chat_reply'] = open_chat_reply
        return Response(data, status=status.HTTP_200_OK)
