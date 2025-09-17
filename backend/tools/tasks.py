from celery import shared_task
from django.apps import apps
from gamification.services import AIServiceFactory
import logging
import json

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=300)
def distill_and_save_memory(self, entry_id: int):
    """
    Destyluje pamięć po zakończonej sesji AIJournalEntry (toolkit gotowy) i zapisuje 1–3 fragmenty do AIMemoryFragment.
    """
    try:
        AIJournalEntry = apps.get_model('tools', 'AIJournalEntry')
        AIMemoryFragment = apps.get_model('tools', 'AIMemoryFragment')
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

        from .prompts import MEMORY_DISTILLER_PROMPT
        response_text = ai_service.generate_response(MEMORY_DISTILLER_PROMPT, session_text)

        # Parsuj tablicę obiektów
        fragments = []
        try:
            parsed = json.loads(response_text)
            if isinstance(parsed, list):
                fragments = parsed[:3]
        except Exception:
            # Spróbuj wyciąć blok JSON
            if isinstance(response_text, str):
                s = response_text.find('[')
                e = response_text.rfind(']')
                if s != -1 and e != -1 and e > s:
                    try:
                        parsed = json.loads(response_text[s:e+1])
                        if isinstance(parsed, list):
                            fragments = parsed[:3]
                    except Exception:
                        fragments = []

        if not fragments:
            logger.info("Brak fragmentów do zapisania po destylacji (entry_id=%s)", entry_id)
            return

        # path_code użytkownika
        path_code = None
        try:
            UserPathSelection = apps.get_model('onboarding', 'UserPathSelection')
            selection = UserPathSelection.objects.filter(user=user).select_related('path').first()
            if selection and selection.path:
                path_code = selection.path.code_name
        except Exception:
            path_code = None
        path_code = path_code or 'UNKNOWN_PATH'

        # Zapis fragmentów
        for f in fragments:
            mtype = (f.get('type') or '').strip().lower() if isinstance(f, dict) else ''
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
