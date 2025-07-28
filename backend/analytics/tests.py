from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from onboarding.models import Path, GamificationVariant, VariantType
from tools.models import StressLevel
from .models import UserActivity, ActivityType

User = get_user_model()

class AnalyticsIntegrationTests(APITestCase):
    """
    Testy integracyjne logowania aktywności użytkownika w systemie.
    """

    def setUp(self):
        # Adresy URL
        self.register_url = reverse('register')
        self.login_url = reverse('token_obtain_pair')
        self.select_path_url = reverse('select-path')
        self.stress_journal_url = reverse('stressjournal-list')

        # Dane testowego użytkownika
        self.user_data = {
            'email': 'testuser@example.com',
            'username': 'testuser',
            'password': 'TestPassword123!'
        }
        
        # Ścieżka i wariant do testów
        self.path = Path.objects.create(
            code_name="TEST_PATH",
            display_name="Ścieżka Testowa",
            description="Opis ścieżki"
        )
        self.variant = GamificationVariant.objects.create(
            variant_type=VariantType.POINTS_AND_LEVELS,
            display_name="Wariant Testowy",
            description="Opis wariantu",
            config={},
            is_active=True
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
        response = self.client.post(self.login_url, self.user_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Sprawdzenie, czy nagroda za pierwsze logowanie została zalogowana
        self.assertTrue(
            UserActivity.objects.filter(user=user, activity_type=ActivityType.FIRST_LOGIN_REWARDED).exists()
        )

        # Onboarding (Wybór Ścieżki)
        token = response.data['access']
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