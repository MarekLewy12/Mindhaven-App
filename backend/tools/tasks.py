from celery import shared_task
from django.apps import apps
from gamification.services import AIServiceFactory
from analytics.services import log_user_activity
from analytics.models import ActivityType
import logging

logger = logging.getLogger(__name__)

# Modele
MODEL_MAP = {
    'StressJournal': 'tools.StressJournal',
    'ConfidenceBuilder': 'tools.ConfidenceBuilder',
    'InnerCriticReframer': 'tools.InnerCriticReframer',
    'PositivePerspective': 'tools.PositivePerspective',
    'GoodMomentsJournal': 'tools.GoodMomentsJournal',
}

def get_prompts_for_instance(instance):
    """funkcja do generowania promptów na podstawie typu instancji."""
    model_name = instance.__class__.__name__

    if model_name == 'InnerCriticReframer':
        system_prompt = "Jesteś empatycznym, wspierającym coachem. Twoim zadaniem jest pomóc użytkownikowi przeformułować jego krytyczną myśl na bardziej konstruktywną i życzliwą. Odpowiedz w języku polskim, w ciepłym, spokojnym tonie."
        user_prompt = f"Moja krytyczna myśl to: '{instance.critic_statement}'. Kontekst sytuacji: '{instance.context or 'brak'}'. Zaproponuj alternatywną, wspierającą perspektywę."
        return system_prompt, user_prompt
    
    if model_name == 'ConfidenceBuilder':
        system_prompt = "Jesteś wspierającym mentorem, który pomaga dostrzegać i doceniać własne sukcesy. Twoja odpowiedź ma być motywująca i wzmacniająca. Odpowiedz po polsku."
        user_prompt = f"Osiągnąłem sukces: '{instance.success_title}'. Opis: '{instance.success_description}'. Zidentyfikowane mocne strony: '{instance.strengths_identified}'. Pomóż mi zobaczyć, jak mogę to wykorzystać do budowania dalszej pewności siebie."
        return system_prompt, user_prompt

    if model_name == 'PositivePerspective':
        system_prompt = "Jesteś optymistycznym coachem, który pomaga znajdować pozytywne aspekty w trudnych sytuacjach. Twoja odpowiedź ma inspirować i pokazywać nowe perspektywy. Odpowiedz po polsku w ciepłym, motywującym tonie."
        user_prompt = f"Trudna sytuacja: '{instance.challenge_description}'. Moje początkowe myśli: '{instance.initial_thoughts or 'brak'}'. Moja przepracowana perspektywa: '{instance.reframed_perspective}'. Pomóż mi zobaczyć jeszcze więcej pozytywów w tej sytuacji i zasugeruj powody do wdzięczności."
        return system_prompt, user_prompt
    
    if model_name == 'GoodMomentsJournal':
        system_prompt = "Jesteś empatycznym, wspierającym przyjacielem. Twoim zadaniem jest celebrowanie małych radości razem z użytkownikiem. Odpowiedz w języku polskim, w ciepłym, entuzjastycznym, ale nienachalnym tonie. Skup się na wzmocnieniu pozytywnych emocji."
        user_prompt = f"Użytkownik podzielił się ze mną swoim dobrym momentem. Tytuł: '{instance.title}'. Treść: '{instance.content}'. Napisz krótki, ciepły i autentyczny komentarz, który sprawi, że użytkownik poczuje się zauważony i doceniony. Nie dawaj rad, po prostu ciesz się razem z nim."
        return system_prompt, user_prompt

    if model_name == 'StressJournal':
        system_prompt = (
            "Jesteś empatycznym, uważnym coachem dobrostanu. Odpowiadasz krótko, po polsku,"
            " w ciepłym i wspierającym tonie. Pomagasz nazwać emocje, zauważyć wzorce"
            " i podpowiadasz 1–2 delikatne strategie radzenia sobie. Unikaj oceny, moralizowania"
            " i specjalistycznego żargonu. Zadbaj o normalizację reakcji i poczucie sprawczości."
        )
        def map_stress(level):
            mapping = {
                'VERY_LOW': 'bardzo niski',
                'LOW': 'niski',
                'MEDIUM': 'średni',
                'HIGH': 'wysoki',
                'VERY_HIGH': 'bardzo wysoki',
            }
            return mapping.get(level, str(level).lower())

        user_prompt = (
            f"Sytuacja: '{(instance.situation_description or '').strip()}'.\n"
            f"Poziom stresu: {map_stress(instance.stress_level)}.\n"
            f"Reakcje fizyczne: '{(instance.physical_reactions or 'brak').strip()}'.\n"
            f"Emocje: '{(instance.emotional_reactions or 'brak').strip()}'.\n"
            f"Wzorce myślowe: '{(instance.thought_patterns or 'brak').strip()}'.\n"
            f"Strategia radzenia sobie: '{(instance.coping_strategy or 'brak').strip()}',"
            f" skuteczność: {getattr(instance, 'strategy_effectiveness', 0)}/10.\n"
            f"Wnioski/insighty: '{(instance.insights or 'brak').strip()}'.\n\n"
            "Proszę: 1) krótka, empatyczna normalizacja, 2) jedno zwięzłe spostrzeżenie,"
            " 3) 1–2 łagodne sugestie dalszych kroków lub ćwiczeń oddechowych/relaksacyjnych."
        )
        return system_prompt, user_prompt

    # TODO: Dodać prompty dla innych narzędzi
    
    return None, None

@shared_task(bind=True, max_retries=3, default_retry_delay=300)
def generate_ai_response_task(self, model_name, instance_id):
    """
    Asynchroniczne zadanie do generowania odpowiedzi AI dla dowolnego modelu narzędzia.
    """
    try:
        model_path = MODEL_MAP.get(model_name)
        if not model_path:
            logger.error(f"Nie znaleziono modelu o nazwie: {model_name}")
            return

        Model = apps.get_model(model_path)
        instance = Model.objects.get(pk=instance_id)
        
        logger.info(f"Rozpoczynam generowanie odpowiedzi AI dla {model_name} o ID: {instance_id}")

        model_preference = instance.user.profile.ai_model_preference
        service_name = {"gpt-4o": "gpt", "deepseek": "deepseek", "claude-3-sonnet": "claude"}.get(model_preference, "gpt")
        ai_service = AIServiceFactory.create_service(service_name)
        
        system_prompt, user_prompt = get_prompts_for_instance(instance)
        if not system_prompt:
            logger.warning(f"Brak zdefiniowanych promptów dla modelu {model_name}")
            return
            
        ai_response_text = ai_service.generate_response(system_prompt, user_prompt)

        if ai_response_text:
            instance.ai_response = ai_response_text
            if hasattr(instance, 'ai_reframed_narrative'):
                 instance.ai_reframed_narrative = ai_response_text
            instance.save(update_fields=['ai_response'] if not hasattr(instance, 'ai_reframed_narrative') else ['ai_response', 'ai_reframed_narrative'])
            logger.info(f"Pomyślnie zapisano odpowiedź AI dla {model_name} o ID: {instance_id}")
            try:
                log_user_activity(
                    user=instance.user,
                    activity_type=ActivityType.AI_RESPONSE_GENERATED,
                    activity_data={
                        'tool': model_name,
                        'entry_id': instance.id,
                    },
                    xp_earned=0,
                )
            except Exception:
                logger.warning("Nie udało się zalogować aktywności AI_RESPONSE_GENERATED")

    except Model.DoesNotExist:
        logger.error(f"Obiekt {model_name} o ID {instance_id} nie istnieje.")
    except Exception as e:
        logger.error(f"Błąd podczas generowania odpowiedzi AI dla {model_name} ID {instance_id}: {e}")
        self.retry(exc=e)
