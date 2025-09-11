import logging
import json

from .prompts import SYSTEM_PROMPTS
from gamification.services import AIServiceFactory


def get_ai_response(tool_type: str, user_input: str, user, stage: str = 'main'):
    """
    Szkielet funkcji zwracającej odpowiedź AI dla danego narzędzia.

    - Pobiera słownik promptów z SYSTEM_PROMPTS na podstawie tool_type.
    - Próbuje znaleźć klucz odpowiadający `stage`; w przeciwnym razie używa klucza 'main'.
    - Jeśli nie znajdzie odpowiedniego promptu, zgłasza błąd.
    - Buduje prosty user_prompt z user_input.
    - Tworzy instancję serwisu AI w oparciu o preferencje użytkownika.
    - Zwraca tekst odpowiedzi wygenerowany przez serwis AI (lub None w razie błędu).
    """
    logger = logging.getLogger(__name__)

    try:
        prompts_for_tool = SYSTEM_PROMPTS.get(tool_type)
        selected_system_prompt = None

        # 1) Upewnij się, że mamy słownik promptów dla danego narzędzia
        if isinstance(prompts_for_tool, dict):
            # 2) Spróbuj dopasować przekazany stage
            selected_system_prompt = prompts_for_tool.get(stage)
            # 3) Jeśli nie znaleziono lub None, spróbuj klucza 'main'
            if not selected_system_prompt:
                selected_system_prompt = prompts_for_tool.get('main')

        # 4) Jeśli nic nie wybrano, zgłoś błąd
        if not selected_system_prompt:
            raise ValueError(
                f"Brak zdefiniowanego system_prompt dla tool_type='{tool_type}', stage='{stage}' ani domyślnego 'main'"
            )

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
        response_text = ai_service.generate_response(selected_system_prompt, user_prompt)

        # Parsowanie do JSON
        parsed = None
        try:
            parsed = json.loads(response_text)
        except Exception:
            # fragment JSON jeśli model dodał opis/ozdobniki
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
