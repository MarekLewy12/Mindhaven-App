from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

from onboarding.models import GamificationVariant, GamificationUserAssignment
from .models import AchievementBadge, UserBadge, BadgeRarity

User = get_user_model()


class BadgeSystemTestCase(TestCase):
    fixtures = ['initial_paths_variants.json']
    def setUp(self):
        """Przygotowanie danych testowych przed każdym testem"""
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="badge_test@example.com",
            username="badgeuser",
            password="testpass123"
        )
        
        # Logowanie użytkownika
        self.client.force_authenticate(user=self.user)
        
        # Użyj wariantu odznak, aby testy przyznawania odznak działały deterministycznie
        self.gamification_variant = GamificationVariant.objects.get(
            variant_type="BADGES_AND_ACHIEVEMENTS"
        )

        # Przypisanie wariantu do użytkownika
        GamificationUserAssignment.objects.create(
            user=self.user,
            variant=self.gamification_variant
        )
        
        # Utworzenie odznak testowych
        self.stress_badge = AchievementBadge.objects.create(
            code_name="STRESS_JOURNAL_3",
            display_name="Początkujący Dziennikarz Stresu",
            description="Stwórz 3 wpisy w dzienniku stresu",
            rarity=BadgeRarity.COMMON,
            criteria={
                "tool": "StressJournal",
                "type": "count",
                "threshold": 3
            }
        )
        
        self.confidence_badge = AchievementBadge.objects.create(
            code_name="CONFIDENCE_BUILDER_2",
            display_name="Budowniczy Pewności",
            description="Stwórz 2 ćwiczenia budowania pewności siebie",
            rarity=BadgeRarity.COMMON,
            criteria={
                "tool": "ConfidenceBuilder",
                "type": "count",
                "threshold": 2
            }
        )

    def test_badge_awarded_via_stress_journal_api(self):
        """Test: Odznaka jest przyznawana po utworzeniu wpisu przez API"""
        # Sprawdzenie, że użytkownik nie ma żadnych odznak na początku
        self.assertEqual(UserBadge.objects.filter(user=self.user).count(), 0)
        
        # Utworzenie 3 wpisów przez API
        for i in range(3):
            data = {
                "situation_description": f"Stresująca sytuacja {i+1}",
                "stress_level": "MEDIUM",
                "coping_strategy": "Głębokie oddychanie",
                "strategy_effectiveness": 7
            }
            response = self.client.post('/api/v1/tools/stressjournal/', data)
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie, że użytkownik otrzymał odznakę
        user_badges = UserBadge.objects.filter(user=self.user)
        self.assertEqual(user_badges.count(), 1)
        self.assertEqual(user_badges.first().badge, self.stress_badge)

    def test_badge_awarded_via_confidence_builder_api(self):
        """Test: Odznaka jest przyznawana po utworzeniu ćwiczenia pewności siebie przez API"""
        # Sprawdzenie, że użytkownik nie ma żadnych odznak na początku
        self.assertEqual(UserBadge.objects.filter(user=self.user).count(), 0)
        
        # Utworzenie 2 ćwiczeń przez API
        for i in range(2):
            data = {
                "success_title": f"Sukces {i+1}",
                "success_description": "Opis mojego sukcesu",
                "strengths_identified": "Moje mocne strony",
                "confidence_boost": 8
            }
            response = self.client.post('/api/v1/tools/confidencebuilder/', data)
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie, że użytkownik otrzymał odznakę
        user_badges = UserBadge.objects.filter(user=self.user)
        self.assertEqual(user_badges.count(), 1)
        self.assertEqual(user_badges.first().badge, self.confidence_badge)

    def test_no_duplicate_badges_via_api(self):
        """Test: Odznaka nie jest przyznawana drugi raz przez API"""
        # Utworzenie 5 wpisów przez API (powyżej progu 3)
        for i in range(5):
            data = {
                "situation_description": f"Sytuacja {i+1}",
                "stress_level": "HIGH",
                "coping_strategy": "Medytacja",
                "strategy_effectiveness": 6
            }
            response = self.client.post('/api/v1/tools/stressjournal/', data)
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie, że użytkownik ma tylko jedną odznakę
        user_badges = UserBadge.objects.filter(user=self.user, badge=self.stress_badge)
        self.assertEqual(user_badges.count(), 1)

    def test_multiple_tools_multiple_badges_via_api(self):
        """Test: Użytkownik może zdobyć odznaki z różnych narzędzi przez API"""
        # Utworzenie wpisów w dzienniku stresu
        for i in range(3):
            data = {
                "situation_description": f"Stres {i+1}",
                "stress_level": "LOW",
                "coping_strategy": "Relaksacja",
                "strategy_effectiveness": 7
            }
            response = self.client.post('/api/v1/tools/stressjournal/', data)
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Utworzenie ćwiczeń budowania pewności siebie
        for i in range(2):
            data = {
                "success_title": f"Osiągnięcie {i+1}",
                "success_description": "Moje osiągnięcie",
                "strengths_identified": "Determinacja",
                "confidence_boost": 9
            }
            response = self.client.post('/api/v1/tools/confidencebuilder/', data)
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie, że użytkownik otrzymał obie odznaki
        user_badges = UserBadge.objects.filter(user=self.user)
        self.assertEqual(user_badges.count(), 2)
        
        badge_names = [ub.badge.display_name for ub in user_badges]
        self.assertIn("Początkujący Dziennikarz Stresu", badge_names)
        self.assertIn("Budowniczy Pewności", badge_names)
