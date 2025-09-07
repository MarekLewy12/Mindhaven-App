from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from onboarding.models import GamificationUserAssignment, Path, GamificationVariant, UserPathSelection, VariantType
from analytics.models import UserActivity, ResearchMetrics, ActivityType
from tools.models import RelaxationTechnique, StressLevel, RelaxationExerciseHistory, ConfidenceBuilder, PositivePerspective, StressJournal
from .models import UserActivity, ActivityType
from datetime import timedelta
from django.utils import timezone
from freezegun import freeze_time

from .tasks import calculate_weekly_metrics_for_user

User = get_user_model()

class AnalyticsIntegrationTests(APITestCase):
    """
    Testy integracyjne logowania aktywności użytkownika w systemie.
    """

    fixtures = ['initial_paths_variants.json']

    def setUp(self):
        # Adresy URL
        self.register_url = reverse('register')
        self.login_url = reverse('token_obtain_pair')
        self.select_path_url = reverse('select-path')
        self.stress_journal_url = reverse('stressjournal-list')
        self.confidence_builder_url = reverse('confidencebuilder-list')
        self.inner_critic_reframer_url = reverse('innercriticreframer-list')
        self.positive_perspective_url = reverse('positiveperspective-list')
        self.good_moments_journal_url = reverse('goodmomentsjournal-list') 
        self.relaxation_exercise_url = reverse('relaxationexercisehistory-list')

        # Dane testowego użytkownika
        self.user_data = {
            'email': 'testuser@example.com',
            'username': 'testuser',
            'password': 'TestPassword123!',
            'study_consent': True,
        }
        
        # Ścieżka i wariant do testów (z fixtures)
        self.path = Path.objects.get(code_name="OAZA_SPOKOJU")
        self.variant = GamificationVariant.objects.get(
            variant_type=VariantType.POINTS_AND_LEVELS
        )

    def test_user_journey_logs_activities_correctly(self):
        """
        Główny test sprawdzający, czy kluczowe akcje użytkownika 
        są poprawnie logowane w tabeli UserActivity.
        """
        # Rejestracja
        response = self.client.post(self.register_url, self.user_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        # Sprawdzenie, czy aktywność rejestracji została zalogowana
        user = User.objects.get(email=self.user_data['email'])
        self.assertTrue(
            UserActivity.objects.filter(user=user, activity_type=ActivityType.USER_REGISTERED).exists()
        )

        # Pierwsze Logowanie
        login_resp = self.client.post(self.login_url, {
            'email': self.user_data['email'],
            'password': self.user_data['password'],
        }, format='json')
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        
        # Sprawdzenie, czy nagroda za pierwsze logowanie została zalogowana
        self.assertTrue(
            UserActivity.objects.filter(user=user, activity_type=ActivityType.FIRST_LOGIN_REWARDED).exists()
        )

        # Onboarding (Wybór Ścieżki)
        token = login_resp.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        response = self.client.post(self.select_path_url, {'path_id': self.path.id}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        stress_entry_data = {
            'situation_description': 'Testowa sytuacja stresowa.',
            'stress_level': StressLevel.MEDIUM,
            'coping_strategy': 'Testowa strategia',
            'strategy_effectiveness': 5
        }
        response = self.client.post(self.stress_journal_url, stress_entry_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.assertTrue(
            UserActivity.objects.filter(user=user, activity_type=ActivityType.STRESS_JOURNAL_ENTRY).exists()
        )

        total_activities = UserActivity.objects.filter(user=user).count()
        self.assertEqual(total_activities, 3)
        
        last_activity = UserActivity.objects.filter(user=user).first()
        self.assertEqual(last_activity.activity_type, ActivityType.STRESS_JOURNAL_ENTRY)
        self.assertIsNotNone(last_activity.path)
        self.assertIsNotNone(last_activity.variant)
        self.assertEqual(last_activity.activity_data['journal_entry_id'], response.data['id'])

    def test_confidence_builder_logs_activity(self):
        """Test sprawdzający, czy wpis w Konstruktorze Pewności Siebie jest logowany."""
        # Rejestracja i logowanie
        self.client.post(self.register_url, self.user_data, format='json')
        login_resp = self.client.post(self.login_url, {
            'email': self.user_data['email'],
            'password': self.user_data['password'],
        }, format='json')
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        token = login_resp.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        # Wybór ścieżki
        user = User.objects.get(email=self.user_data['email'])
        self.client.post(self.select_path_url, {'path_id': self.path.id}, format='json')
        
        # Tworzenie wpisu w Konstruktorze Pewności Siebie
        confidence_data = {
            'success_title': 'Moje osiągnięcie',
            'success_description': 'Udało mi się coś osiągnąć',
            'strengths_identified': 'Jestem wytrwały',
            'confidence_boost': 8
        }
        response = self.client.post(self.confidence_builder_url, confidence_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie logowania aktywności
        self.assertTrue(
            UserActivity.objects.filter(user=user, activity_type=ActivityType.CONFIDENCE_BUILDER_ENTRY).exists()
        )
        
        activity = UserActivity.objects.filter(user=user, activity_type=ActivityType.CONFIDENCE_BUILDER_ENTRY).first()
        self.assertEqual(activity.activity_data['journal_entry_id'], response.data['id'])

    def test_inner_critic_reframer_logs_activity(self):
        """Test sprawdzający, czy wpis w Rozbrajaczu Wewnętrznego Krytyka jest logowany."""
        # Rejestracja i logowanie
        self.client.post(self.register_url, self.user_data, format='json')
        login_resp = self.client.post(self.login_url, {
            'email': self.user_data['email'],
            'password': self.user_data['password'],
        }, format='json')
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        token = login_resp.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        # Wybór ścieżki
        user = User.objects.get(email=self.user_data['email'])
        self.client.post(self.select_path_url, {'path_id': self.path.id}, format='json')
        
        # Tworzenie wpisu w Rozbrajaczu Wewnętrznego Krytyka
        critic_data = {
            'critic_statement': 'Jestem bezużyteczny',
            'context': 'Po niepowodzeniu w pracy'
        }
        response = self.client.post(self.inner_critic_reframer_url, critic_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie logowania aktywności
        self.assertTrue(
            UserActivity.objects.filter(user=user, activity_type=ActivityType.INNER_CRITIC_REFRAMER_ENTRY).exists()
        )
        
        activity = UserActivity.objects.filter(user=user, activity_type=ActivityType.INNER_CRITIC_REFRAMER_ENTRY).first()
        self.assertEqual(activity.activity_data['journal_entry_id'], response.data['id'])

    def test_positive_perspective_logs_activity(self):
        """Test sprawdzający, czy wpis w Pozytywnej Perspektywie jest logowany."""
        # Rejestracja i logowanie
        self.client.post(self.register_url, self.user_data, format='json')
        login_resp = self.client.post(self.login_url, {
            'email': self.user_data['email'],
            'password': self.user_data['password'],
        }, format='json')
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        token = login_resp.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        # Wybór ścieżki
        user = User.objects.get(email=self.user_data['email'])
        self.client.post(self.select_path_url, {'path_id': self.path.id}, format='json')
        
        # Tworzenie wpisu w Pozytywnej Perspektywie
        perspective_data = {
            'challenge_description': 'Trudne zadanie w pracy',
            'reframed_perspective': 'To szansa na naukę',
            'optimism_level': 7
        }
        response = self.client.post(self.positive_perspective_url, perspective_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie logowania aktywności
        self.assertTrue(
            UserActivity.objects.filter(user=user, activity_type=ActivityType.POSITIVE_PERSPECTIVE_ENTRY).exists()
        )
        
        activity = UserActivity.objects.filter(user=user, activity_type=ActivityType.POSITIVE_PERSPECTIVE_ENTRY).first()
        self.assertEqual(activity.activity_data['journal_entry_id'], response.data['id'])

    def test_good_moments_journal_logs_activity(self):
        """Test sprawdzający, czy wpis w Dzienniku Dobrych Chwil jest logowany."""
        # Rejestracja i logowanie
        self.client.post(self.register_url, self.user_data, format='json')
        login_resp = self.client.post(self.login_url, {
            'email': self.user_data['email'],
            'password': self.user_data['password'],
        }, format='json')
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        token = login_resp.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        # Wybór ścieżki
        user = User.objects.get(email=self.user_data['email'])
        self.client.post(self.select_path_url, {'path_id': self.path.id}, format='json')
        
        # Tworzenie wpisu w Dzienniku Dobrych Chwil
        moment_data = {
            'title': 'Piękny zachód słońca',
            'content': 'Widziałem dzisiaj wspaniały zachód słońca'
        }
        response = self.client.post(self.good_moments_journal_url, moment_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie logowania aktywności
        self.assertTrue(
            UserActivity.objects.filter(user=user, activity_type=ActivityType.GOOD_MOMENT_ADDED).exists()
        )
        
        activity = UserActivity.objects.filter(user=user, activity_type=ActivityType.GOOD_MOMENT_ADDED).first()
        self.assertEqual(activity.activity_data['journal_entry_id'], response.data['id'])

    def test_relaxation_exercise_logs_activity(self):
        """Test sprawdzający, czy ukończenie ćwiczenia relaksacyjnego jest logowane."""
        # Import i utworzenie techniki relaksacyjnej
        from tools.models import RelaxationTechnique
        technique = RelaxationTechnique.objects.create(
            name='Oddychanie przeponowe',
            description='Spokojne oddychanie',
            instructions='Oddychaj głęboko przeponą',
            duration_minutes=10,
            category='oddychanie',
            difficulty_level=1
        )
        
        # Rejestracja i logowanie
        self.client.post(self.register_url, self.user_data, format='json')
        login_resp = self.client.post(self.login_url, {
            'email': self.user_data['email'],
            'password': self.user_data['password'],
        }, format='json')
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        token = login_resp.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        # Wybór ścieżki
        user = User.objects.get(email=self.user_data['email'])
        self.client.post(self.select_path_url, {'path_id': self.path.id}, format='json')
        
        # Ukończenie ćwiczenia relaksacyjnego
        exercise_data = {
            'technique': technique.id,
            'stress_before': 8,
            'stress_after': 4
        }
        response = self.client.post(self.relaxation_exercise_url, exercise_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie logowania aktywności
        self.assertTrue(
            UserActivity.objects.filter(user=user, activity_type=ActivityType.RELAXATION_COMPLETED).exists()
        )
        
        activity = UserActivity.objects.filter(user=user, activity_type=ActivityType.RELAXATION_COMPLETED).first()
        self.assertEqual(activity.activity_data['exercise_id'], response.data['id'])

    def test_badge_earned_logs_activity(self):
        """Test sprawdzający, czy zdobycie odznaki jest logowane."""
        # Import modeli gamifikacji
        from gamification.models import AchievementBadge, UserBadge
        from gamification.services import check_and_award_badges
        
        # Utworzenie odznaki testowej  
        badge = AchievementBadge.objects.create(
            code_name='STRESS_WARRIOR_BRONZE',
            display_name='Wojownik Stresu - Brąz',
            description='Napisz 3 wpisy w Dzienniku Stresu',
            rarity='COMMON',
            criteria={'tool': 'StressJournal', 'type': 'count', 'threshold': 3}
        )
        
        # Użyj istniejącego wariantu odznak
        badge_variant = GamificationVariant.objects.get(
            variant_type=VariantType.BADGES_AND_ACHIEVEMENTS
        )
        
        # Rejestracja i logowanie
        self.client.post(self.register_url, self.user_data, format='json')
        login_resp = self.client.post(self.login_url, {
            'email': self.user_data['email'],
            'password': self.user_data['password'],
        }, format='json')
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        token = login_resp.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        # Wybór ścieżki
        user = User.objects.get(email=self.user_data['email'])
        self.client.post(self.select_path_url, {'path_id': self.path.id}, format='json')
        
        # Manualnie przypisanie wariantu odznak
        from onboarding.models import GamificationUserAssignment
        assignment = GamificationUserAssignment.objects.get(user=user)
        assignment.variant = badge_variant
        assignment.save()
        
        # Utworzenie 3 wpisów w Dzienniku Stresu (aby spełnić warunki odznaki)
        stress_entry_data = {
            'situation_description': 'Testowa sytuacja stresowa.',
            'stress_level': StressLevel.MEDIUM,
            'coping_strategy': 'Testowa strategia',
            'strategy_effectiveness': 5
        }
        
        for i in range(3):
            stress_entry_data['situation_description'] = f'Sytuacja stresowa {i+1}'
            self.client.post(self.stress_journal_url, stress_entry_data, format='json')
        
        # Sprawdzenie logowania zdobycia odznaki
        self.assertTrue(
            UserActivity.objects.filter(user=user, activity_type=ActivityType.BADGE_EARNED).exists()
        )
        
        activity = UserActivity.objects.filter(user=user, activity_type=ActivityType.BADGE_EARNED).first()
        self.assertEqual(activity.activity_data['badge_code_name'], 'STRESS_WARRIOR_BRONZE')
        self.assertEqual(activity.activity_data['badge_rarity'], 'COMMON')

    def test_level_up_logs_activity(self):
        """Test sprawdzający, czy awans na nowy poziom jest logowany."""
        # Import modeli gamifikacji
        from gamification.models import ExperienceLevel
        
        # Utworzenie poziomów doświadczenia
        level1 = ExperienceLevel.objects.create(
            level_number=1,
            name='Początkujący',
            required_xp=0
        )
        level2 = ExperienceLevel.objects.create(
            level_number=2,
            name='Zaawansowany',
            required_xp=50  # próg na 50 XP
        )
        
        # Rejestracja i logowanie
        self.client.post(self.register_url, self.user_data, format='json')
        login_resp = self.client.post(self.login_url, {
            'email': self.user_data['email'],
            'password': self.user_data['password'],
        }, format='json')
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        token = login_resp.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        # Wybór ścieżki
        user = User.objects.get(email=self.user_data['email'])
        self.client.post(self.select_path_url, {'path_id': self.path.id}, format='json')
        # Stabilizacja: przypnij wariant punktowy, aby uruchomić mechanikę XP/LEVEL_UP
        points_variant = GamificationVariant.objects.get(
            variant_type=VariantType.POINTS_AND_LEVELS
        )
        from onboarding.models import GamificationUserAssignment
        assignment = GamificationUserAssignment.objects.get(user=user)
        assignment.variant = points_variant
        assignment.save()
        
        # Utworzenie 5 wpisów w Dzienniku Stresu (każdy daje 10 XP, razem 50 XP - wystarczy do awansu)
        stress_entry_data = {
            'situation_description': 'Testowa sytuacja stresowa.',
            'stress_level': StressLevel.MEDIUM,
            'coping_strategy': 'Testowa strategia',
            'strategy_effectiveness': 5
        }
        
        for i in range(5):
            stress_entry_data['situation_description'] = f'Długa sytuacja stresowa {i+1} - wystarczająco długa aby zdobyć bazowe XP'
            self.client.post(self.stress_journal_url, stress_entry_data, format='json')
        
        # Sprawdzenie logowania awansu na nowy poziom
        self.assertTrue(
            UserActivity.objects.filter(user=user, activity_type=ActivityType.LEVEL_UP).exists()
        )
        
        activity = UserActivity.objects.filter(user=user, activity_type=ActivityType.LEVEL_UP).first()
        self.assertEqual(activity.activity_data['previous_level'], 1)
        self.assertEqual(activity.activity_data['new_level'], 2)

    def test_story_progress_logs_activity(self):
        """Test sprawdzający, czy postęp w narracji jest logowany."""
        # Import modeli gamifikacji
        from gamification.models import StoryChapter
        
        # Utworzenie rozdziałów narracji
        chapter1 = StoryChapter.objects.create(
            chapter_number=1,
            title='Początek Podróży',
            description='Pierwsza część historii',
            unlock_criteria={'tool': 'StressJournal', 'count': 1}
        )
        chapter2 = StoryChapter.objects.create(
            chapter_number=2,
            title='Rozwój Historii',
            description='Druga część historii',
            unlock_criteria={'tool': 'StressJournal', 'count': 2}
        )
        
        # Utworzenie wariantu narracyjnego
        narrative_variant = GamificationVariant.objects.get(
            variant_type=VariantType.NARRATIVE_JOURNEY
        )
        
        # Rejestracja i logowanie
        self.client.post(self.register_url, self.user_data, format='json')
        login_resp = self.client.post(self.login_url, {
            'email': self.user_data['email'],
            'password': self.user_data['password'],
        }, format='json')
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        token = login_resp.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        # Wybór ścieżki z wariantem narracyjnym
        user = User.objects.get(email=self.user_data['email'])
        self.client.post(self.select_path_url, {'path_id': self.path.id}, format='json')
        
        # Manualnie przypisanie wariantu narracyjnego
        from onboarding.models import GamificationUserAssignment
        assignment = GamificationUserAssignment.objects.get(user=user)
        assignment.variant = narrative_variant
        assignment.save()
        
        # Utworzenie 2 wpisów w Dzienniku Stresu (aby spełnić warunki odblokowania rozdziału 2)
        stress_entry_data = {
            'situation_description': 'Testowa sytuacja stresowa.',
            'stress_level': StressLevel.MEDIUM,
            'coping_strategy': 'Testowa strategia',
            'strategy_effectiveness': 5
        }
        
        for i in range(2):
            stress_entry_data['situation_description'] = f'Sytuacja stresowa {i+1}'
            self.client.post(self.stress_journal_url, stress_entry_data, format='json')
        
        # Sprawdzenie logowania postępu w narracji
        self.assertTrue(
            UserActivity.objects.filter(user=user, activity_type=ActivityType.STORY_PROGRESS).exists()
        )
        
        activity = UserActivity.objects.filter(user=user, activity_type=ActivityType.STORY_PROGRESS).first()
        self.assertEqual(activity.activity_data['previous_chapter_number'], 1)
        self.assertEqual(activity.activity_data['new_chapter_number'], 2)
        self.assertEqual(activity.activity_data['chapter_title'], 'Rozwój Historii')


class CalculateWeeklyMetricsTest(TestCase):
    """
    Testy dla zadania asynchronicznego obliczania tygodniowych metryk
    dla użytkownika.
    """

    fixtures = ['initial_paths_variants.json']

    def setUp(self):
        # Użytkownik, ścieżka, wariant
        self.user = User.objects.create_user(
            email='test@example.com',
            username='testuser',
            password='testpassword'
        )
        self.path = Path.objects.get(code_name="OAZA_SPOKOJU")
        self.variant = GamificationVariant.objects.get(
            variant_type=VariantType.POINTS_AND_LEVELS
        )
        UserPathSelection.objects.create(user=self.user, path=self.path)
        GamificationUserAssignment.objects.create(user=self.user, variant=self.variant)

        # Czasy aktywności
        base_time = timezone.now().replace(hour=12, minute=0, second=0, microsecond=0)

        self.first_activity_time = (base_time - timedelta(days=4)).replace(hour=10, minute=0)
        self.second_activity_time = (base_time - timedelta(days=4)).replace(hour=10, minute=5)
        self.third_activity_time = (base_time - timedelta(days=2)).replace(hour=18, minute=0)
        self.fourth_activity_time = (base_time - timedelta(days=2)).replace(hour=18, minute=10)
        self.fifth_activity_time = (base_time - timedelta(days=1)).replace(hour=20, minute=0)
        self.sixth_activity_time = (base_time - timedelta(days=1)).replace(hour=20, minute=3)

        # Pomocnicze dane
        # Relaksacyjna technika
        self.technique = RelaxationTechnique.objects.create(
            name='Oddychanie przeponowe',
            description='Technika oddechu przeponowego',
            instructions='Skup się na oddechu, wykonuj wdech nosem i wolny wydech ustami',
            duration_minutes=10,
            category='breathing',
            difficulty_level=1
        )

        # Pierwszy dzień
        # 1. Wpis do StressJournal + UserActivity
        with freeze_time(self.first_activity_time):
            sj_entry_1 = StressJournal.objects.create(
                user=self.user,
                situation_description='Sytuacja stresowa (test)',
                stress_level=StressLevel.MEDIUM,
                coping_strategy='Oddychanie',
                strategy_effectiveness=5
            )
            UserActivity.objects.create(
                user=self.user,
                activity_type=ActivityType.STRESS_JOURNAL_ENTRY,
                activity_data={'journal_entry_id': sj_entry_1.id},
                path=self.path,
                variant=self.variant,
            )

        # 2. Wpis do ConfidenceBuilder + UserActivity
        with freeze_time(self.second_activity_time):
            cb_entry = ConfidenceBuilder.objects.create(
                user=self.user,
                success_title='Mały sukces',
                success_description='Udało mi się ukończyć zadanie',
                strengths_identified='Wytrwałość',
                confidence_boost=8
            )
            UserActivity.objects.create(
                user=self.user,
                activity_type=ActivityType.CONFIDENCE_BUILDER_ENTRY,
                activity_data={'journal_entry_id': cb_entry.id, 'confidence_boost': 8},
                path=self.path,
                variant=self.variant,
            )

        # Drugi dzień
        # 3. Ćwiczenie relaksacyjne + UserActivity
        with freeze_time(self.third_activity_time):
            relax_entry = RelaxationExerciseHistory.objects.create(
                user=self.user,
                technique=self.technique,
                stress_before=7,
                stress_after=3,
            )
            UserActivity.objects.create(
                user=self.user,
                activity_type=ActivityType.RELAXATION_COMPLETED,
                activity_data={
                    'exercise_id': relax_entry.id,
                    'stress_before': 7,
                    'stress_after': 3
                },
                path=self.path,
                variant=self.variant,
            )

        # 4. Drugi wpis do StressJournal + UserActivity
        with freeze_time(self.fourth_activity_time):
            sj_entry_2 = StressJournal.objects.create(
                user=self.user,
                situation_description='Kolejna stresująca sytuacja',
                stress_level=StressLevel.HIGH,
                coping_strategy='Krótki spacer',
                strategy_effectiveness=6
            )
            UserActivity.objects.create(
                user=self.user,
                activity_type=ActivityType.STRESS_JOURNAL_ENTRY,
                activity_data={'journal_entry_id': sj_entry_2.id},
                path=self.path,
                variant=self.variant,
            )

        # Trzeci dzień
        # 5. Wpis do PositivePerspective + UserActivity
        with freeze_time(self.fifth_activity_time):
            pp_entry = PositivePerspective.objects.create(
                user=self.user,
                challenge_description='Trudne zadanie w pracy',
                reframed_perspective='To okazja do nauki',
                optimism_level=7
            )
            UserActivity.objects.create(
                user=self.user,
                activity_type=ActivityType.POSITIVE_PERSPECTIVE_ENTRY,
                activity_data={'journal_entry_id': pp_entry.id, 'optimism_level': 7},
                path=self.path,
                variant=self.variant,
            )

        # 6. Odznaka
        with freeze_time(self.sixth_activity_time):
            UserActivity.objects.create(
                user=self.user,
                activity_type=ActivityType.BADGE_EARNED,
                activity_data={'badge_code_name': 'TEST_BADGE', 'badge_rarity': 'COMMON'},
                path=self.path,
                variant=self.variant,
            )

    def test_calculate_weekly_metrics_for_user_returns_correct_results(self):
        """Test sprawdzający, czy zadanie asynchroniczne poprawnie oblicza tygodniowe metryki."""
        # Wywołanie zadania asynchronicznego
        calculate_weekly_metrics_for_user(self.user.id)

        metrics = ResearchMetrics.objects.filter(user=self.user).latest('calculated_at')

        # Dni aktywności
        self.assertEqual(metrics.days_active, 3)

        # Liczba sesji
        self.assertEqual(metrics.total_sessions, 3)

        # Liczba wpisów do narzędzi
        self.assertEqual(metrics.total_entries, 4)

        # Regularność (aktywnych dni / 7)
        self.assertAlmostEqual(metrics.regularity_index, 3 / 7.0, places=3)

        # Głębokość zaangażowania (wpisów / dni)
        self.assertAlmostEqual(metrics.engagement_depth, 4 / 3.0, places=3)

        # Średnia redukcja stresu z ćwiczeń relaksacyjnych
        self.assertEqual(metrics.avg_stress_reduction, 4.0)

        # Średni wzrost pewności siebie
        self.assertEqual(metrics.avg_confidence_boost, 8.0)

        # Średni poziom optymizmu
        self.assertEqual(metrics.avg_optimism_increase, 7.0)

        # Użycie funkcji (feature_usage)
        expected_feature_usage = {
            'STRESS_JOURNAL_ENTRY': 2,
            'CONFIDENCE_BUILDER_ENTRY': 1,
            'INNER_CRITIC_REFRAMER_ENTRY': 0,
            'POSITIVE_PERSPECTIVE_ENTRY': 1,
            'GOOD_MOMENT_ADDED': 0,
            'RELAXATION_COMPLETED': 1
        }
        self.assertEqual(metrics.feature_usage, expected_feature_usage)
        self.assertIsNotNone(metrics.calculated_at)
