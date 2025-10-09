from celery import shared_task
from django.conf import settings
from django.db import transaction
from django.utils import timezone
from gamification.services import AIServiceFactory, process_activity
from analytics.models import ActivityType
from analytics.services import log_user_activity
from analytics.utils import get_user_path_code
import logging
import json
from datetime import timedelta
from .models import AIJournalEntry, AIMemoryFragment, PathChatSession
from .prompts import MEMORY_DISTILLER_PROMPT, CHAT_MEMORY_DISTILLER_PROMPT
from .services.success_vault import MAX_SUMMARY_LENGTH, record_success, record_achievement

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=300)
def distill_and_save_memory(self, entry_id: int):
    """
    Destyluje pamięć po zakończonej sesji AIJournalEntry (toolkit gotowy) i zapisuje 1–3 fragmenty do AIMemoryFragment.
    """
    try:
        entry = AIJournalEntry.objects.get(pk=entry_id)
        user = entry.user

        # kontekst do destylacji
        context = {
            'user_input': entry.user_input,
            'diagnostic_summary': entry.diagnostic_summary,
            'cognitive_distortion_identified': entry.cognitive_distortion_identified,
            'assistance': entry.reframing_challenge_data,
            'toolkit': entry.intervention_toolkit,
            'history_tail': (entry.conversation_history or [])[-8:],
        }
        try:
            session_text = json.dumps(context, ensure_ascii=False)
        except Exception:
            session_text = str(context)

        preference = getattr(getattr(user, "profile", None), "ai_model_preference", None)
        alias = {"gpt-4o": "gpt", "deepseek": "deepseek", "claude-3-sonnet": "claude"}.get(preference, "gpt")
        ai_service = AIServiceFactory.create_service(alias)
        response_text = ai_service.generate_json_response(MEMORY_DISTILLER_PROMPT, session_text)

        fragments = _parse_fragment_response(response_text)

        if not fragments:
            logger.info("Brak fragmentów do zapisania po destylacji (entry_id=%s)", entry_id)
            return

        try: 
            path_code = get_user_path_code(user)
        except Exception:
            path_code = 'UNKNOWN_PATH'

        # Zapis fragmentów
        for f in fragments:
            mtype = (f.get('type') or '').strip().lower() if isinstance(f, dict) else ''
            if mtype == 'success':
                summary = f.get('summary') if isinstance(f, dict) else None
                if not summary:
                    continue
                try:
                    record_success(
                        user=user,
                        summary=summary[:MAX_SUMMARY_LENGTH],
                        source_tool=entry.tool_type,
                        path_code=path_code,
                        payload=f,
                    )
                except Exception as exc:
                    logger.warning("Nie udało się zapisać sukcesu z destylacji entry_id=%s: %s", entry_id, exc)
                continue
            if mtype == 'achievement':
                summary = f.get('summary') if isinstance(f, dict) else None
                if not summary:
                    continue
                try:
                    record_achievement(
                        user=user,
                        summary=summary[:MAX_SUMMARY_LENGTH],
                        source_tool=entry.tool_type,
                        path_code=path_code,
                        payload=f,
                    )
                except Exception as exc:
                    logger.warning("Nie udało się zapisać osiągnięcia z destylacji entry_id=%s: %s", entry_id, exc)
                continue
            if mtype == 'insight':
                memory_type = 'INSIGHT'
            elif mtype == 'worry':
                memory_type = 'WORRY'
            elif mtype == 'mantra':
                memory_type = 'MANTRA'
            else:
                memory_type = 'INSIGHT'

            summary = f.get('summary') if isinstance(f, dict) else None
            if not summary:
                continue

            AIMemoryFragment.objects.create(
                user=user,
                path_code=path_code,
                source_tool=entry.tool_type,
                memory_type=memory_type,
                summary=summary[:300],
                payload=f,
                importance=0.6,
            )

        logger.info("Zapisano %d fragmentów pamięci dla entry_id=%s", len(fragments), entry_id)
    except AIJournalEntry.DoesNotExist:
        logger.error("AIJournalEntry id=%s nie istnieje", entry_id)
    except Exception as e:
        logger.error("Błąd destylacji pamięci dla entry_id=%s: %s", entry_id, e)
        self.retry(exc=e)


@shared_task
def create_mood_memory_fragment(entry_id: int):
    try:
        entry = AIJournalEntry.objects.get(pk=entry_id)
        mood = entry.session_metadata.get('mood', 'unknown')
        user = entry.user
        summary = f"Nastrój: {mood}"
        if entry.user_input:
            summary += f" - {entry.user_input[:50]}"

        try:
            path_code = get_user_path_code(user)
        except Exception:
            path_code = 'UNKNOWN_PATH'

        AIMemoryFragment.objects.create(
            user=entry.user,
            path_code=path_code,
            source_tool=AIJournalEntry.ToolType.MOOD_COMPASS,
            memory_type='MOOD_LOG',
            summary=summary,
            payload={'mood': mood, 'note': entry.user_input}
        )
        logger.info(f"Stworzono fragment pamięci MOOD_LOG dla wpisu {entry_id}")
    except AIJournalEntry.DoesNotExist:
        logger.warning(f"Nie znaleziono AIJournalEntry o ID {entry_id} do stworzenia pamięci.")


def _parse_fragment_response(response_text):
    """Parse AI response into a list of dict fragments."""
    fragments = []
    if not response_text:
        return fragments

    parsed = []
    if isinstance(response_text, list):
        parsed = response_text
    elif isinstance(response_text, dict):
        parsed = [response_text]
    elif isinstance(response_text, tuple):
        parsed = list(response_text)
    elif isinstance(response_text, str):
        loaded = None
        try:
            loaded = json.loads(response_text)
        except Exception:
            s = response_text.find('[')
            e = response_text.rfind(']')
            if s != -1 and e != -1 and e > s:
                try:
                    loaded = json.loads(response_text[s:e + 1])
                except Exception:
                    loaded = None
            else:
                loaded = None

        if isinstance(loaded, dict):
            parsed = [loaded]
        elif isinstance(loaded, list):
            parsed = loaded

    fragments = [f for f in parsed if isinstance(f, dict)]
    fragments = [
        f for f in fragments
        if isinstance(f.get('summary'), str) and f.get('summary').strip()
    ]
    return fragments[:3]


@shared_task(bind=True, max_retries=3, default_retry_delay=300)
def distill_chat_session_memory(self, session_id: str):
    try:
        with transaction.atomic():
            session = (
                PathChatSession.objects
                .select_for_update()
                .select_related('user')
                .get(pk=session_id)
            )
            if session.status != PathChatSession.Status.CLOSED_FOR_DISTILLATION:
                logger.info(
                    "Sesja %s ma status %s – pomijam destylację",
                    session_id,
                    session.status,
                )
                return
    except PathChatSession.DoesNotExist:
        logger.warning("Nie znaleziono PathChatSession o ID=%s", session_id)
        return

    user = session.user
    history_limit = getattr(settings, 'PATH_CHAT_CONTEXT_HISTORY_LIMIT', 12)
    messages_tail = (session.messages or [])[-history_limit:]
    history_payload = {
        'path_code': session.path_code,
        'messages': messages_tail,
    }

    try:
        session_text = json.dumps(history_payload, ensure_ascii=False)
    except Exception:
        session_text = str(history_payload)

    preference = getattr(getattr(user, "profile", None), "ai_model_preference", None)
    alias = {"gpt-4o": "gpt", "deepseek": "deepseek", "claude-3-sonnet": "claude"}.get(preference, "gpt")

    try:
        ai_service = AIServiceFactory.create_service(alias)
        response_text = ai_service.generate_json_response(CHAT_MEMORY_DISTILLER_PROMPT, session_text)
    except Exception as exc:
        logger.error("Błąd AI podczas destylacji sesji %s: %s", session_id, exc)
        raise self.retry(exc=exc)

    fragments = _parse_fragment_response(response_text)

    if not fragments:
        logger.info("Brak fragmentów do zapisania po destylacji sesji %s", session_id)

    try:
        path_code = session.path_code or get_user_path_code(user)
    except Exception:
        path_code = 'UNKNOWN_PATH'

    created_fragments = []
    for fragment in fragments:
        mtype = (fragment.get('type') or '').strip().lower()
        if mtype == 'success':
            summary = fragment.get('summary')
            if not summary:
                continue
            try:
                record_success(
                    user=user,
                    summary=summary[:MAX_SUMMARY_LENGTH],
                    source_tool='PATH_CHAT',
                    path_code=path_code,
                    payload=fragment,
                )
            except Exception as exc:
                logger.warning("Nie udało się zapisać sukcesu z destylacji czatu %s: %s", session_id, exc)
            continue
        if mtype == 'achievement':
            summary = fragment.get('summary')
            if not summary:
                continue
            try:
                record_achievement(
                    user=user,
                    summary=summary[:MAX_SUMMARY_LENGTH],
                    source_tool='PATH_CHAT',
                    path_code=path_code,
                    payload=fragment,
                )
            except Exception as exc:
                logger.warning("Nie udało się zapisać osiągnięcia z destylacji czatu %s: %s", session_id, exc)
            continue
        if mtype == 'insight':
            memory_type = 'INSIGHT'
        elif mtype == 'worry':
            memory_type = 'WORRY'
        elif mtype == 'mantra':
            memory_type = 'MANTRA'
        else:
            memory_type = 'INSIGHT'

        summary = fragment.get('summary') if isinstance(fragment, dict) else None
        if not summary:
            continue

        created = AIMemoryFragment.objects.create(
            user=user,
            path_code=path_code,
            source_tool='PATH_CHAT',
            memory_type=memory_type,
            summary=summary[:300],
            payload=fragment,
            importance=0.6,
        )
        created_fragments.append(created)
        log_user_activity(
            user=user,
            activity_type=ActivityType.MEMORY_FRAGMENT_CREATED,
            activity_data={
                'fragment_id': created.id,
                'source': 'PATH_CHAT',
                'session_id': str(session.id),
            },
        )

    session.mark_distilled()
    session.save(update_fields=['status', 'distilled_at'])

    session_seconds = 0
    if session.closed_at:
        try:
            session_seconds = max((session.closed_at - session.created_at).total_seconds(), 0)
        except Exception:
            session_seconds = 0

    xp_awarded = 0
    try:
        xp_result = process_activity(
            user=user,
            action_type='PATH_CHAT_SESSION_DISTILLED',
            session_seconds=session_seconds,
        )
        xp_awarded = xp_result.get('xp_awarded', 0) if isinstance(xp_result, dict) else 0
    except Exception:
        logger.exception("Nie udało się przyznać XP za destylację sesji %s", session_id)

    log_user_activity(
        user=user,
        activity_type=ActivityType.PATH_CHAT_SESSION_DISTILLED,
        activity_data={
            'session_id': str(session.id),
            'path_code': path_code,
            'fragments_created': len(created_fragments),
        },
        xp_earned=xp_awarded,
    )


@shared_task
def close_inactive_chat_sessions():
    inactivity_minutes = getattr(settings, 'PATH_CHAT_SESSION_INACTIVITY_MINUTES', 60)
    cutoff = timezone.now() - timedelta(minutes=inactivity_minutes)

    stale_sessions = (
        PathChatSession.objects
        .select_related('user')
        .filter(status=PathChatSession.Status.ACTIVE, last_updated_at__lt=cutoff)
    )

    closed_count = 0
    for session in stale_sessions:
        try:
            session.mark_closed(PathChatSession.Status.CLOSED_INACTIVE)
        except ValueError:
            continue
        session.save()
        closed_count += 1
        log_user_activity(
            user=session.user,
            activity_type=ActivityType.PATH_CHAT_SESSION_AUTO_CLOSED,
            activity_data={
                'session_id': str(session.id),
                'path_code': session.path_code,
                'inactive_minutes': inactivity_minutes,
            },
        )

    if closed_count:
        logger.info("Automatycznie zamknięto %s nieaktywnych sesji czatu", closed_count)
