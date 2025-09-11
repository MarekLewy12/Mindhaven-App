import logging
import json

from .prompts import SYSTEM_PROMPTS
from gamification.services import AIServiceFactory


def get_ai_response(tool_type: str, user_input: str, user):
    """
    Szkielet funkcji zwracającej odpowiedź AI dla danego narzędzia.

    - Pobiera system_prompt z SYSTEM_PROMPTS na podstawie tool_type.
    - Buduje prosty user_prompt z user_input.
    - Tworzy instancję serwisu AI w oparciu o preferencje użytkownika.
    - Zwraca tekst odpowiedzi wygenerowany przez serwis AI (lub None w razie błędu).
    """
    logger = logging.getLogger(__name__)

    try:
        system_prompt = SYSTEM_PROMPTS.get(tool_type)
        if not system_prompt:
            raise ValueError(f"Brak promptu systemowego dla tool_type='{tool_type}'")

        user_prompt = (
            f"Kontekst: Użytkownik podzielił się następującym zmartwieniem: {user_input}"
        )

        # Mapowanie preferencji profilu użytkownika na aliasy fabryki
        preference = getattr(getattr(user, "profile", None), "ai_model_preference", None)
        alias_map = {
            "gpt-4o": "gpt",
            "deepseek": "deepseek",
            "claude-3-sonnet": "claude",
        }
        service_alias = alias_map.get(preference, "gpt")

        ai_service = AIServiceFactory.create_service(service_alias)
        response_text = ai_service.generate_response(system_prompt, user_prompt)

        # Parsowanie do JSON
        parsed = None
        try:
            parsed = json.loads(response_text)
        except Exception:
            # Spróbuj wyciągnąć fragment JSON jeśli model dodał opis/ozdobniki
            if isinstance(response_text, str):
                start = response_text.find('{')
                end = response_text.rfind('}')
                if start != -1 and end != -1 and end > start:
                    try:
                        parsed = json.loads(response_text[start : end + 1])
                    except Exception:
                        parsed = None
        if parsed is None:
            logger.error("Nie udało się sparsować odpowiedzi AI do JSON")
            return None

        # Walidacja podstawowa dla znanych typów narzędzi
        if tool_type == 'TRANSFORMATOR_ZMARTWIEN':
            if not isinstance(parsed, dict):
                logger.error("Odpowiedź AI nie jest obiektem JSON (dict) dla TRANSFORMATOR_ZMARTWIEN")
                return None
            required_keys = {'mantra', 'krok', 'pytanie'}
            missing = required_keys.difference(parsed.keys())
            if missing:
                logger.warning("Brak oczekiwanych kluczy w odpowiedzi AI: %s", ", ".join(sorted(missing)))
        return parsed
    except Exception as e:
        logger.error("Błąd podczas generowania odpowiedzi AI: %s", e)
        return None
