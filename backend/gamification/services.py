from django.utils import timezone
from datetime import timedelta
from tools.models import AIJournalEntry, AIMemoryFragment
from .models import UserExperience, ExperienceLevel, AchievementBadge, UserBadge, UserStoryProgress, StoryChapter
from onboarding.models import GamificationUserAssignment, VariantType
from analytics.services import log_user_activity
from analytics.models import ActivityType, UserActivity

from abc import ABC, abstractmethod
from openai import OpenAI
from anthropic import Anthropic
import os
from django.db.models import Q


def _check_ai_tool_count(user, criteria):
    """Sprawdza liczbę użyć narzędzia AI (AIJournalEntry)."""
    tool_type = criteria.get("ai_tool_type")
    threshold = criteria.get("threshold")
    if not tool_type or threshold is None:
        return False

    # sejf sukcesów liczy wszystkie typy wpisów
    if tool_type == "SKARBIEC_DOWODOW":
 
        return AIMemoryFragment.objects.filter(
            user=user,
            memory_type__in=[AIMemoryFragment.MemoryType.SUCCESS, AIMemoryFragment.MemoryType.ACHIEVEMENT]
        ).count() >= threshold

    return AIJournalEntry.objects.filter(user=user, tool_type=tool_type).count() >= threshold

def _check_activity_count(user, criteria):
    """Sprawdza liczbę wystąpień danej aktywności (UserActivity)."""
    action = criteria.get("action")
    threshold = criteria.get("threshold")
    if not action or threshold is None:
        return False
        
    if action == "ACTION_PLAN_COMPLETED" and criteria.get("steps_gte"):
        steps_threshold = criteria.get("steps_gte")
        return UserActivity.objects.filter(
            user=user, 
            activity_type=action,
            activity_data__total_steps__gte=steps_threshold
        ).count() >= threshold

    return UserActivity.objects.filter(user=user, activity_type=action).count() >= threshold

def _check_streak(user, criteria):
    """Sprawdza, czy użytkownik ma aktywną serię o wymaganej długości."""
    action = criteria.get("action")
    threshold = criteria.get("threshold")
    if not action or threshold is None:
        return False
    
    last_activity = UserActivity.objects.filter(user=user, activity_type=action).order_by('-created_at').first()
    if not last_activity or not isinstance(last_activity.activity_data, dict):
        return False
        
    current_streak = last_activity.activity_data.get('streak', 0)
    return current_streak >= threshold

CRITERIA_CHECKERS = {
    'count': {
        'ai_tool_type': _check_ai_tool_count,
        'action': _check_activity_count,
    },
    'streak': {
        'action': _check_streak,
    },
    'event': {
        'action': lambda user, criteria: _check_activity_count(user, {**criteria, 'threshold': 1}),
    },
}




# KONFIGURACJA NAGRÓD ZA AKTYWNOŚCI
ACTION_REWARDS = {
    # NAGRODY ZA AKTYWNOŚCI SYSTEMOWE
    'USER_REGISTRATION': {
        'base_xp': 25,
    },
    'FIRST_LOGIN': {
        'base_xp': 15,
    },
    'COMPLETE_RELAXATION': {
        'base_xp': 10,
        'min_session_seconds': 60,
    },

    # NARZĘDZIA AI (AIJournalEntry)
    'AI_TOOL_NAVIGATOR_SPOKOJU': {
        'base_xp': 10,
        'deep_reflection_bonus_xp': 5,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'user_input',
    },
    'AI_TOOL_TRANSFORMATOR_ZMARTWIEN': {
        'base_xp': 12,
        'deep_reflection_bonus_xp': 5,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'user_input',
    },
    'AI_TOOL_TRENER_PEWNOSCI': {
        'base_xp': 12,
        'deep_reflection_bonus_xp': 5,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'user_input',
    },
    'AI_TOOL_SKARBIEC_DOWODOW': {
        'base_xp': 12,
        'deep_reflection_bonus_xp': 5,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'user_input',
    },
    'AI_TOOL_KULTYWATOR_NADZIEI': {
        'base_xp': 12,
        'deep_reflection_bonus_xp': 5,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'user_input',
    },
    'AI_TOOL_GENERATOR_PERSPEKTYW': {
        'base_xp': 12,
        'deep_reflection_bonus_xp': 5,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'user_input',
    },
    'AI_TOOL_GENERIC_ENTRY': {
        'base_xp': 10,
        'deep_reflection_bonus_xp': 5,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'user_input',
    },
    'AI_FEEDBACK_GIVEN': {
        'base_xp': 5,
    },
    'AI_TOOL_SESSION_COMPLETED': {
        'base_xp': 25,
    },
    'GRATITUDE_JOURNAL_ENTRY_CREATED': {
        'base_xp': 10,
        'deep_reflection_bonus_xp': 5,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'content',
    },
    'GRATITUDE_JOURNAL_ANSWER_RECORDED': {
        'base_xp': 6,
        'deep_reflection_bonus_xp': 4,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'user_response_to_ai',
    },
    'MOOD_CHECKIN_RECORDED': {
        'base_xp': 5,
    },
    'PATH_CHAT_SESSION_DISTILLED': {
        'base_xp': 25,
    },
    'SUCCESS_VAULT_MANUAL_ADDED': {
        'base_xp': 10,
    },
    'SUCCESS_VAULT_FAVORITED': {
        'base_xp': 0,
    },
    'SUCCESS_VAULT_UNFAVORITED': {
        'base_xp': 0,
    },
    'SUCCESS_VAULT_DELETED': {
        'base_xp': 0,
    },
    'SUCCESS_VAULT_ACHIEVEMENT_RECORDED': {
        'base_xp': 2,
    },
    'AFFIRMATIONS_GENERATED': {
        'base_xp': 15,
    },
    'ACTION_PLAN_CREATED': {
        'base_xp': 10,
    },
    'ACTION_STEP_COMPLETED': {
        'base_xp': 5,
    },
    'ACTION_PLAN_COMPLETED': {
        'base_xp': 50,
        'min_steps_for_bonus': 5,
        'bonus_xp': 25,
    },
}

def process_activity(user, action_type, **kwargs):
    """
    Główna funkcja przetwarzająca aktywność użytkownika i przyznająca nagrody.
    Zwraca słownik w formacie {'xp_awarded': int, 'extra_data': dict}.
    """
    result = {'xp_awarded': 0, 'extra_data': {}}

    try:
        assignment = user.gamification_assignment
    except GamificationUserAssignment.DoesNotExist:
        return result

    variant_type = assignment.variant.variant_type

    if action_type == 'DASHBOARD_VISIT':
        today = timezone.localdate()
        today_visit = (
            UserActivity.objects
            .filter(user=user, activity_type=ActivityType.DASHBOARD_VISIT, created_at__date=today)
            .order_by('created_at')
            .first()
        )

        xp_awarded = 0
        streak = 1

        if today_visit:
            data = today_visit.activity_data or {}
            try:
                streak = int(data.get('streak') or 1)
            except Exception:
                streak = 1
        else:
            last_visit = (
                UserActivity.objects
                .filter(user=user, activity_type=ActivityType.DASHBOARD_VISIT)
                .order_by('-created_at')
                .first()
            )

            yesterday = today - timedelta(days=1)
            if last_visit and last_visit.created_at.date() == yesterday:
                try:
                    last_streak = int((last_visit.activity_data or {}).get('streak') or 1)
                except Exception:
                    last_streak = 1
                streak = last_streak + 1
            else:
                streak = 1

            if variant_type == VariantType.POINTS_AND_LEVELS:
                xp_awarded = min(5 * streak, 50)
                if xp_awarded > 0:
                    add_experience(user, xp_awarded)

        result['xp_awarded'] = xp_awarded
        result['extra_data'] = {'streak': streak, 'rewarded_xp': xp_awarded}

        if variant_type == VariantType.POINTS_AND_LEVELS:
            return result

    if variant_type == VariantType.POINTS_AND_LEVELS:
        config = ACTION_REWARDS.get(action_type)
        if config:
            total_xp = config.get('base_xp', 0)

            if action_type == 'ACTION_PLAN_COMPLETED':
                activity_data = kwargs.get('activity_data', {})
                steps_count = activity_data.get('total_steps', 0)
                min_steps = config.get('min_steps_for_bonus')
                
                if min_steps and steps_count >= min_steps:
                    total_xp += config.get('bonus_xp', 0)


            min_session_seconds = config.get('min_session_seconds')
            if min_session_seconds is not None:
                session_seconds = kwargs.get('session_seconds')
                try:
                    session_seconds_value = float(session_seconds)
                except (TypeError, ValueError):
                    session_seconds_value = 0
                if session_seconds_value < float(min_session_seconds):
                    return result

            instance = kwargs.get('instance')
            reflection_field = config.get('reflection_field_name')
            min_length = config.get('min_length_for_bonus')

            if instance and reflection_field and min_length:
                content = getattr(instance, reflection_field, "") or ""
                if len(content) >= min_length:
                    total_xp += config.get('deep_reflection_bonus_xp', 0)

            if total_xp > 0:
                add_experience(user, total_xp)
                result['xp_awarded'] = total_xp

    elif variant_type == VariantType.BADGES_AND_ACHIEVEMENTS:
        check_and_award_badges(user)

    elif variant_type == VariantType.NARRATIVE_JOURNEY:
        check_and_update_narrative_progress(user)

    return result


def add_experience(user, xp_to_add):
    """
    Dodaje punkty doświadczenia (XP) do konta użytkownika,
    sprawdza awans na wyższy poziom i aktualizuje postęp.
    """
    if xp_to_add <= 0:
        return None

    first_level = ExperienceLevel.objects.order_by('level_number').first()
    if not first_level:
        return None
    
    next_level_init = ExperienceLevel.objects.filter(level_number=first_level.level_number + 1).first()
    init_xp_to_next_level = next_level_init.required_xp if next_level_init else 0

    experience, created = UserExperience.objects.get_or_create(
        user=user,
        defaults={'current_level': first_level, 'total_xp': 0, 'xp_to_next_level': init_xp_to_next_level}
    )

    # Dodajemy punkty
    experience.total_xp += xp_to_add
    experience.last_xp_gained = timezone.now()

    # Logika sprawdzania awansu na wyższy poziom
    all_levels = ExperienceLevel.objects.order_by('level_number')
    previous_level = experience.current_level
    new_level = experience.current_level

    for level in all_levels:
        if experience.total_xp >= level.required_xp:
            new_level = level
        else:
            break
    
    # Sprawdzenie czy nastąpił awans na nowy poziom
    level_up_occurred = new_level.level_number > previous_level.level_number
    
    experience.current_level = new_level

    # Obliczenie, ile XP brakuje do następnego poziomu
    next_level = all_levels.filter(level_number=new_level.level_number + 1).first()
    if next_level:
        experience.xp_to_next_level = next_level.required_xp - experience.total_xp
    else:
        # Użytkownik osiągnął maksymalny poziom
        experience.xp_to_next_level = 0
    
    experience.save()
    
    # Logowanie awansu na nowy poziom
    if level_up_occurred:
        log_user_activity(
            user=user,
            activity_type=ActivityType.LEVEL_UP,
            activity_data={
                'previous_level': previous_level.level_number,
                'new_level': new_level.level_number,
                'total_xp': experience.total_xp,
                'xp_gained': xp_to_add
            },
            xp_earned=0  # XP już zostało przyznane wcześniej
        )
    
    return experience

def check_and_award_badges(user):
    """
    Sprawdza, czy użytkownik spełnia warunki do zdobycia odznak i przyznaje je.
    """
    awarded = []
    try:
        user_path = user.path_selection.path
    except UserPathSelection.DoesNotExist:
        user_path = None

    badges_to_check_query = AchievementBadge.objects.exclude(user_badges__user=user)
    path_query = Q(path=user_path) | Q(path__isnull=True)
    badges_to_check = badges_to_check_query.filter(path_query)

    for badge in badges_to_check:
        criteria = badge.criteria or {}
        criteria_type = criteria.get("type") # Np. 'count', 'streak'
        
        # główny słownik "sprawdzaczy"
        main_checker = CRITERIA_CHECKERS.get(criteria_type)
        if not main_checker:
            continue

        # wybierana jest funkcja sprawdzająca na podstawie kryteriów (np. 'ai_tool_type' lub 'action')
        checker_function = None
        if "ai_tool_type" in criteria:
            checker_function = main_checker.get('ai_tool_type')
        elif "action" in criteria:
            checker_function = main_checker.get('action')

        if checker_function and checker_function(user, criteria):
            # Warunek spełniony!
            user_badge, created = UserBadge.objects.get_or_create(user=user, badge=badge)
            if created:
                log_user_activity(
                    user=user,
                    activity_type=ActivityType.BADGE_EARNED,
                    activity_data={"badge_id": badge.id, "badge_name": badge.display_name}
                )
                awarded.append(badge)

    return awarded

def check_and_update_narrative_progress(user):
    """
    Sprawdza postęp użytkownika w narracji i aktualizuje jego status.
    """
    try:
        assignment = user.gamification_assignment
        if assignment.variant.variant_type != VariantType.NARRATIVE_JOURNEY:
            return None
        user_path = user.path_selection.path
    except (GamificationUserAssignment.DoesNotExist, UserPathSelection.DoesNotExist):
        return None

    progress, created = UserStoryProgress.objects.get_or_create(user=user, defaults={
        'current_chapter': StoryChapter.objects.filter(path=user_path).order_by('chapter_number').first()
    })

    if not progress.current_chapter:
        return None

    next_chapter = StoryChapter.objects.filter(
        path=user_path,
        chapter_number=progress.current_chapter.chapter_number + 1
    ).first()

    if not next_chapter:
        return None # Ukończono wszystkie rozdziały

    criteria = next_chapter.unlock_criteria or {}
    
    is_unlocked = False
    if "ai_tool_type" in criteria:
        is_unlocked = _check_ai_tool_count(user, {**criteria, 'threshold': criteria.get('count')})
    elif "action" in criteria:
        is_unlocked = _check_activity_count(user, {**criteria, 'threshold': criteria.get('count')})

    if is_unlocked:
        previous_chapter = progress.current_chapter
        progress.current_chapter = next_chapter
        progress.save()

        log_user_activity(
            user=user,
            activity_type=ActivityType.STORY_PROGRESS,
            activity_data={
                "previous_chapter": previous_chapter.chapter_number,
                "new_chapter": next_chapter.chapter_number,
                "chapter_title": next_chapter.title
            }
        )
        return {"unlocked_chapter": next_chapter}

    return None

# --- SERWISY AI ---

class AIModelService(ABC):
    """
    Abstrakcyjna klasa bazowa dla usług AI
    """
    def __init__(self, api_key=None):
        self.api_key = api_key or self._get_default_api_key()
        if not self.api_key:
            raise ValueError(f"Brak klucza API dla serwisu {self.__class__.__name__}")
        self.client = self._initialize_client()
    
    @abstractmethod
    def _get_default_api_key(self):
        """
        Metoda abstrakcyjna do pobrania domyślnego klucza API
        """
        pass

    @abstractmethod
    def _initialize_client(self):
        """
        Metoda abstrakcyjna do inicjalizacji klienta API
        """
        pass

    @abstractmethod
    def generate_response(self, system_prompt, user_prompt):
        """
        Główna metoda do generowania odpowiedzi tekstowej (czat, konwersacja)
        """
        pass
    
    @abstractmethod
    def generate_json_response(self, system_prompt, user_prompt):
        """
        Metoda do generowania odpowiedzi w formacie JSON (narzędzia, generatory)
        """
        pass


class OpenAIService(AIModelService):
    """
    Serwis do komunikacji z OpenAI API
    """
    def _get_default_api_key(self):
        return os.getenv('OPENAI_API_KEY', None)
    
    def _initialize_client(self):
        return OpenAI(api_key=self.api_key)
    
    def generate_response(self, system_prompt, user_prompt):
        """Generuje odpowiedź tekstową (dla czatów, konwersacji)"""
        try:
            response = self.client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=800,
                temperature=0.7,
                timeout=60  # 60 sekund timeout
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"Błąd API OpenAI: {e}")
            raise Exception(f"Wystąpił problem z połączeniem z asystentem AI (OpenAI): {str(e)}")
    
    def generate_json_response(self, system_prompt, user_prompt):
        """Generuje odpowiedź w formacie JSON (dla narzędzi, generatorów)"""
        try:
            response = self.client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=800,
                temperature=0.7,
                timeout=60,  # 60 sekund timeout
                response_format={"type": "json_object"}  # Wymuszenie formatu JSON
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"Błąd API OpenAI: {e}")
            raise Exception(f"Wystąpił problem z połączeniem z asystentem AI (OpenAI): {str(e)}")

class DeepseekService(AIModelService):
    """
    Serwis do komunikacji z Deepseek API
    """
    def _get_default_api_key(self):
        return os.getenv('DEEPESEEK_API_KEY', None)
    
    def _initialize_client(self):
        return OpenAI(api_key=self.api_key, base_url="https://api.deepseek.com/v1")

    
    def generate_response(self, system_prompt, user_prompt):
        """Generuje odpowiedź tekstową (dla czatów, konwersacji)"""
        try:
            response = self.client.chat.completions.create(
                model="deepseek-chat",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=800,
                temperature=0.7,
                timeout=60  # 60 sekund timeout
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"Błąd API Deepseek: {e}")
            raise Exception(f"Wystąpił problem z połączeniem z asystentem AI (Deepseek): {str(e)}")
    
    def generate_json_response(self, system_prompt, user_prompt):
        """Generuje odpowiedź w formacie JSON (dla narzędzi, generatorów)"""
        try:
            response = self.client.chat.completions.create(
                model="deepseek-chat",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=800,
                temperature=0.7,
                timeout=60,  # 60 sekund timeout
                response_format={"type": "json_object"}  # Wymuszenie formatu JSON
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"Błąd API Deepseek: {e}")
            raise Exception(f"Wystąpił problem z połączeniem z asystentem AI (Deepseek): {str(e)}")
        

class ClaudeService(AIModelService):
    """Konkretna implementacja serwisu dla modeli Anthropic (Claude)."""
    def _get_default_api_key(self):
        return os.getenv('ANTHROPIC_API_KEY')

    def _initialize_client(self):
        return Anthropic(api_key=self.api_key)

    def generate_response(self, system_prompt, user_prompt):
        """Generuje odpowiedź tekstową (dla czatów, konwersacji)"""
        try:
            message = self.client.messages.create(
                model="claude-3-sonnet-20240229",
                max_tokens=800,
                temperature=0.7,
                timeout=60,  # 60 sekund timeout
                system=system_prompt,
                messages=[
                    {"role": "user", "content": user_prompt}
                ]
            )
            return message.content[0].text
        except Exception as e:
            print(f"Błąd API Anthropic: {e}")
            raise Exception(f"Wystąpił problem z połączeniem z asystentem AI (Claude): {str(e)}")
    
    def generate_json_response(self, system_prompt, user_prompt):
        """Generuje odpowiedź w formacie JSON (dla narzędzi, generatorów)"""
        try:
            message = self.client.messages.create(
                model="claude-3-sonnet-20240229",
                max_tokens=800,
                temperature=0.7,
                timeout=60,  # 60 sekund timeout
                system=system_prompt,
                messages=[
                    {"role": "user", "content": user_prompt}
                ]
            )
            return message.content[0].text
        except Exception as e:
            print(f"Błąd API Anthropic: {e}")
            raise Exception(f"Wystąpił problem z połączeniem z asystentem AI (Claude): {str(e)}")
        

class AIServiceFactory:
    """
    Fabryka do tworzenia instancji serwisów AI na podstawie preferencji użytkownika.
    """
    _services = {
        "gpt": OpenAIService,
        "deepseek": DeepseekService,
        "claude": ClaudeService,
    }

    @staticmethod
    def create_service(model_name):
        """
        Tworzy instancję serwisu AI na podstawie nazwy modelu.
        """
        service_class = AIServiceFactory._services.get(model_name)
        if not service_class:
            raise ValueError(f"Nieobsługiwany model AI: {model_name}")
        return service_class()
