from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

from onboarding.models import GamificationVariant, GamificationUserAssignment
from .models import AchievementBadge, UserBadge, BadgeRarity, ExperienceLevel, UserExperience
from tools.models import StressJournal, ConfidenceBuilder

User = get_user_model()


class BadgeIntegrationTestCase(TestCase):
    def setUp(self):
        """Przygotowanie danych testowych przed każdym testem"""
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="integration_test@example.com",
            username="integrationuser",
            password="testpass123"
        )
        
        # Logowanie użytkownika
        self.client.force_authenticate(user=self.user)
        
        # Utworzenie pierwszego poziomu doświadczenia
        self.level1 = ExperienceLevel.objects.create(
            level_number=1,
            required_xp=0,
            name="Nowicjusz",
            description="Pierwszy poziom"
        )

        # Drugi poziom doświadczenia
        self.level2 = ExperienceLevel.objects.create(
            level_number=2,
            required_xp=100,
            name="Uczeń",
            description="Drugi poziom"
        )

        # Utworzenie wariantu gamifikacji
        self.gamification_variant = GamificationVariant.objects.create(
            variant_type="POINTS_AND_LEVELS",
            display_name="Podstawowy",
            description="Podstawowa wersja gamifikacji",
            config={}
        )

        # Przypisanie wariantu do użytkownika
        GamificationUserAssignment.objects.create(
            user=self.user,
            variant=self.gamification_variant
        )
        
        # Utworzenie odznaki testowej
        self.stress_badge = AchievementBadge.objects.create(
            name="Początkujący Dziennikarz Stresu",
            description="Stwórz 3 wpisy w dzienniku stresu",
            rarity=BadgeRarity.COMMON,
            criteria={
                "tool": "StressJournal",
                "type": "count",
                "threshold": 3
            }
        )
        
        self.confidence_badge = AchievementBadge.objects.create(
            name="Budowniczy Pewności",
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
        
        badge_names = [ub.badge.name for ub in user_badges]
        self.assertIn("Początkujący Dziennikarz Stresu", badge_names)
        self.assertIn("Budowniczy Pewności", badge_names)

    def test_xp_awarded_for_stress_journal_entry(self):
        """Test: Punkty XP są przyznawane po utworzeniu wpisu w Dzienniku Stresu."""
        # Za krótki opis użytkownik powinien dostać tylko punkty bazowe
        data_short = {
            "situation_description": "Krótki opis.",
            "stress_level": "MEDIUM",
            "coping_strategy": "Test",
            "strategy_effectiveness": 5
        }
        response_short = self.client.post('/api/v1/tools/stressjournal/', data_short)
        self.assertEqual(response_short.status_code, status.HTTP_201_CREATED)

        experience = UserExperience.objects.get(user=self.user)
        self.assertEqual(experience.total_xp, 10) # 10 punktów bazowych za wpis

        # Długi opis powinien dać dodatkowe punkty
        data_long = {
            "situation_description": "To jest bardzo, bardzo długi i refleksyjny opis sytuacji stresowej. Musi on mieć ponad 150 znaków, aby system mógł poprawnie przyznać dodatkowe punkty za głęboką refleksję, co właśnie teraz testujemy.",
            "stress_level": "HIGH",
            "coping_strategy": "Test bonusu",
            "strategy_effectiveness": 8
        }
        response_long = self.client.post('/api/v1/tools/stressjournal/', data_long)
        self.assertEqual(response_long.status_code, status.HTTP_201_CREATED)

        experience.refresh_from_db()
        
        # Oczekiwania: 10 (z pierwszej akcji) + 10 (baza za drugą) + 5 (bonus za drugą) = 25
        self.assertEqual(experience.total_xp, 25)

        print(f"\nTest przyznawania XP zakończony sukcesem! Końcowe XP: {experience.total_xp}")