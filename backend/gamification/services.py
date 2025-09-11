from django.utils import timezone
from datetime import timedelta

try:
    from tools.models import (
        ConfidenceBuilder,
        StressJournal,
        InnerCriticReframer,
        PositivePerspective,
        RelaxationExerciseHistory,
    )
except Exception:
    # Modele narzędzi mogą być niedostępne (np. po ich usunięciu w wersji 2.0)
    ConfidenceBuilder = None
    StressJournal = None
    InnerCriticReframer = None
    PositivePerspective = None
    RelaxationExerciseHistory = None
from .models import UserExperience, ExperienceLevel, AchievementBadge, UserBadge, UserStoryProgress, StoryChapter
from onboarding.models import GamificationUserAssignment, VariantType
from analytics.services import log_user_activity
from analytics.models import ActivityType, UserActivity

from abc import ABC, abstractmethod
from openai import OpenAI
from anthropic import Anthropic
import os

# KONFIGURACJA NAGRÓD ZA AKTYWNOŚCI
ACTION_REWARDS = {
    # NAGRODY ZA WPISY I UŻYWANIE NARZĘDZI
    'ADD_STRESS_JOURNAL': {
        'base_xp': 10,
        'deep_reflection_bonus_xp': 5,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'situation_description',
    },
    'ADD_CONFIDENCE_BUILDER': {
        'base_xp': 15,
        'deep_reflection_bonus_xp': 5,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'success_description',
    },
    'ADD_INNER_CRITIC_REFRAMER': {
        'base_xp': 20,
        'deep_reflection_bonus_xp': 10,
        'min_length_for_bonus': 200,
        'reflection_field_name': 'user_reframed_narrative',
    },
    'ADD_POSITIVE_PERSPECTIVE': {
        'base_xp': 15,
        'deep_reflection_bonus_xp': 5,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'reframed_perspective',
    },
    'ADD_GOOD_MOMENTS_JOURNAL': {
        'base_xp': 15,
        'deep_reflection_bonus_xp': 5,
        'min_length_for_bonus': 150,
        'reflection_field_name': 'content',
    },
    # NAGRODY ZA AKTYWNOŚCI SYSTEMOWE
    'USER_REGISTRATION': {
        'base_xp': 25,
    },
    'FIRST_LOGIN': {
        'base_xp': 15,
    },
    'COMPLETE_RELAXATION': {
        'base_xp': 10,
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
}

def compute_dashboard_streak_and_reward(user):
    """
    Oblicza streak dzienny dla wizyt na dashboardzie i przyznaje XP (jeśli dotyczy).
    Zasady:
    - Jedna nagroda dziennie.
    - Jeśli poprzednia wizyta była wczoraj -> streak + 1, inaczej streak = 1.
    - XP = min(5 * streak, 50)
    - XP przyznawane tylko dla wariantu POINTS_AND_LEVELS.

    Zwraca tuple (streak, xp_awarded).
    """
    today = timezone.localdate()

    # Sprawdź, czy dzisiaj już logowano wizytę – nie przyznawaj ponownie XP
    today_visit = (
        UserActivity.objects
        .filter(user=user, activity_type=ActivityType.DASHBOARD_VISIT, created_at__date=today)
        .order_by('created_at')
        .first()
    )

    if today_visit:
        data = today_visit.activity_data or {}
        streak = int(data.get('streak') or 1)
        return streak, 0

    # Odczytaj ostatnią wcześniejszą wizytę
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

    xp_awarded = min(5 * streak, 50)

    # Przyznaj XP tylko dla wariantu punktowego
    try:
        assignment = user.gamification_assignment
        if assignment.variant.variant_type != VariantType.POINTS_AND_LEVELS:
            xp_awarded = 0
        else:
            if xp_awarded > 0:
                add_experience(user, xp_awarded)
    except GamificationUserAssignment.DoesNotExist:
        xp_awarded = 0

    return streak, xp_awarded

def process_activity(user, action_type, **kwargs):
    """
    Główna funkcja przetwarzająca aktywność użytkownika i przyznająca nagrody.
    """
    total_xp_earned = 0
    try:
        assignment = user.gamification_assignment
        variant_type = assignment.variant.variant_type

        if variant_type == VariantType.POINTS_AND_LEVELS:
            config = ACTION_REWARDS.get(action_type)
            if config:
                total_xp = config.get('base_xp', 0)
                instance = kwargs.get('instance')
                reflection_field = config.get('reflection_field_name')
                min_length = config.get('min_length_for_bonus')

                if instance and reflection_field and min_length:
                    content = getattr(instance, reflection_field, "") or ""
                    if len(content) >= min_length:
                        total_xp += config.get('deep_reflection_bonus_xp', 0)
                
                if total_xp > 0:
                    add_experience(user, total_xp)
                    total_xp_earned = total_xp

        elif variant_type == VariantType.BADGES_AND_ACHIEVEMENTS:
            check_and_award_badges(user)

        elif variant_type == VariantType.NARRATIVE_JOURNEY:
            check_and_update_narrative_progress(user)

    except GamificationUserAssignment.DoesNotExist:
        pass

    return total_xp_earned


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

TOOL_MODEL_MAP = {}
if StressJournal:
    TOOL_MODEL_MAP["StressJournal"] = StressJournal
if ConfidenceBuilder:
    TOOL_MODEL_MAP["ConfidenceBuilder"] = ConfidenceBuilder
if InnerCriticReframer:
    TOOL_MODEL_MAP["InnerCriticReframer"] = InnerCriticReframer
if PositivePerspective:
    TOOL_MODEL_MAP["PositivePerspective"] = PositivePerspective
if RelaxationExerciseHistory:
    TOOL_MODEL_MAP["RelaxationExerciseHistory"] = RelaxationExerciseHistory


def check_and_award_badges(user):
    """
    Sprawdza, czy użytkownik spełnia warunki do zdobycia odznak i przyznaje je
    """
    awarded = []
    for badge in AchievementBadge.objects.all():
        criteria = badge.criteria
        tool = criteria.get("tool")
        badge_type = criteria.get("type")
        threshold = criteria.get("threshold")

        if tool in TOOL_MODEL_MAP and badge_type == "count":
            Model = TOOL_MODEL_MAP[tool]
            count = Model.objects.filter(user=user).count()
            if count >= threshold:
                user_badge, created = UserBadge.objects.get_or_create(
                    user=user,
                    badge=badge
                )
                if created:
                    awarded.append(user_badge)
                    
                    # Logowanie zdobycia odznaki
                    log_user_activity(
                        user=user,
                        activity_type=ActivityType.BADGE_EARNED,
                        activity_data={
                            'badge_id': badge.id,
                            'badge_code_name': badge.code_name,
                            'badge_rarity': badge.rarity,
                            'criteria_met': {'tool': tool, 'count': count, 'threshold': threshold}
                        },
                        xp_earned=0
                    )
    return awarded

def check_and_update_narrative_progress(user):
    """
    Sprawdza postęp użytkownika w narracji i aktualizuje jego status jeśli spełnia warunki
    """
    # sprawdzenie czy użytkownik jest w wariance grywalizacji wykorzystującej narrację
    try:
        assignment = user.gamification_assignment
        if assignment.variant.variant_type != VariantType.NARRATIVE_JOURNEY:
            return
    except GamificationUserAssignment.DoesNotExist:
        return
    
    # pobranie pierwszego rozdziału
    first_chapter = StoryChapter.objects.order_by('chapter_number').first()
    if not first_chapter:
        return 

    progress, created = UserStoryProgress.objects.get_or_create(
        user=user,
        defaults={'current_chapter': first_chapter}
    )

    # znalezienie następnego rozdziału do odblokowania
    next_chapter_number = progress.current_chapter.chapter_number + 1
    next_chapter = StoryChapter.objects.filter(chapter_number=next_chapter_number).first()

    if not next_chapter:
        return

    criteria = next_chapter.unlock_criteria
    tool_name = criteria.get("tool")
    required_count = criteria.get("count")

    if tool_name in TOOL_MODEL_MAP and required_count is not None:
        Model = TOOL_MODEL_MAP[tool_name]
        current_count = Model.objects.filter(user=user).count()

        if current_count >= required_count:
            # Użytkownik spełnia warunki do odblokowania następnego rozdziału
            previous_chapter = progress.current_chapter
            progress.current_chapter = next_chapter
            progress.progress_in_chapter = {}
            progress.save()
            
            # Logowanie postępu w narracji
            log_user_activity(
                user=user,
                activity_type=ActivityType.STORY_PROGRESS,
                activity_data={
                    'previous_chapter_number': previous_chapter.chapter_number,
                    'new_chapter_number': next_chapter.chapter_number,
                    'chapter_title': next_chapter.title,
                    'unlock_criteria_met': {'tool': tool_name, 'count': current_count, 'required': required_count}
                },
                xp_earned=0
            )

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
        Główna metoda do generowania odpowiedzi na podstawie podanych promptów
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
        try:
            response = self.client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=500,
                temperature=0.7
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"Błąd API OpenAI: {e}")
            return "Wystąpił problem z połączeniem z asystentem AI (OpenAI)."

class DeepseekService(AIModelService):
    """
    Serwis do komunikacji z Deepseek API
    """
    def _get_default_api_key(self):
        return os.getenv('DEEPESEEK_API_KEY', None)
    
    def _initialize_client(self):
        return OpenAI(api_key=self.api_key, base_url="https://api.deepseek.com/v1")

    
    def generate_response(self, system_prompt, user_prompt):
        try:
            response = self.client.chat.completions.create(
                model="deepseek-chat",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=500,
                temperature=0.7
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"Błąd API Deepseek: {e}")
            return "Wystąpił problem z połączeniem z asystentem AI (Deepseek)."
        

class ClaudeService(AIModelService):
    """Konkretna implementacja serwisu dla modeli Anthropic (Claude)."""
    def _get_default_api_key(self):
        return os.getenv('ANTHROPIC_API_KEY')

    def _initialize_client(self):
        return Anthropic(api_key=self.api_key)

    def generate_response(self, system_prompt, user_prompt):
        try:
            message = self.client.messages.create(
                model="claude-3-sonnet-20240229",
                max_tokens=500,
                temperature=0.7,
                system=system_prompt,
                messages=[
                    {"role": "user", "content": user_prompt}
                ]
            )
            return message.content[0].text
        except Exception as e:
            print(f"Błąd API Anthropic: {e}")
            return "Wystąpił problem z połączeniem z asystentem AI (Claude)."
        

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
