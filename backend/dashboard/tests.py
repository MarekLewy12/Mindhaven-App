from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from users.models import CustomUser, UserProfile
from onboarding.models import (
    Path,
    GamificationVariant,
    UserPathSelection,
    GamificationUserAssignment,
    VariantType,
)
from gamification.models import (
    ExperienceLevel,
    UserExperience,
    AchievementBadge,
    UserBadge,
    StoryChapter,
    UserStoryProgress,
)

class DashboardAPITestCase(APITestCase):
    """
    Testy dla nowego endpointu /api/v1/dashboard/.
    """

    def setUp(self):
        # Tworzymy użytkownika testowego
        self.user = CustomUser.objects.create_user(
            email="test@example.com", username="testuser", password="testpassword"
        )
        UserProfile.objects.create(user=self.user, display_name="Tester")

        # Tworzymy ścieżkę i warianty grywalizacji
        self.path = Path.objects.create(code_name="TEST_PATH", display_name="Ścieżka Testowa", description="Opis ścieżki testowej")
        
        self.variant_points, _ = GamificationVariant.objects.get_or_create(
            variant_type=VariantType.POINTS_AND_LEVELS,
            defaults={"display_name": "Punkty", "description": "Test", "config": {}, "is_active": True},
        )
        self.variant_badges, _ = GamificationVariant.objects.get_or_create(
            variant_type=VariantType.BADGES_AND_ACHIEVEMENTS,
            defaults={"display_name": "Odznaki", "description": "Test", "config": {}, "is_active": True},
        )
        self.variant_narrative, _ = GamificationVariant.objects.get_or_create(
            variant_type=VariantType.NARRATIVE_JOURNEY,
            defaults={"display_name": "Narracja", "description": "Test", "config": {}, "is_active": True},
        )
                
        # Potrzebne obiekty dla wariantów
        self.level1 = ExperienceLevel.objects.create(level_number=1, required_xp=0, name="Nowicjusz")
        self.level2 = ExperienceLevel.objects.create(level_number=2, required_xp=100, name="Odkrywca")
        
        self.badge = AchievementBadge.objects.create(
            code_name="TEST_BADGE", 
            display_name="Odznaka Testowa",
            description="Opis odznaki",
            criteria={"type": "test"}
        )

        self.chapter1 = StoryChapter.objects.create(
            path=self.path,
            chapter_number=1, 
            title="Początek",
            description="Opis rozdziału",
            unlock_criteria={}
        )
        
        # Adres URL endpointu
        self.url = reverse("dashboard")

    def test_dashboard_unauthenticated(self):
        """Sprawdza, czy niezalogowany użytkownik nie ma dostępu do dashboardu."""
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_dashboard_structure_for_authenticated_user(self):
        """Sprawdza, czy zalogowany użytkownik otrzymuje poprawną strukturę JSON."""
        self.client.force_authenticate(user=self.user)
        response = self.client.get(self.url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Sprawdzamy, czy wszystkie główne klucze są w odpowiedzi
        self.assertIn("user", response.data)
        self.assertIn("gamification", response.data)
        self.assertIn("stats", response.data)
        self.assertIn("tools", response.data)
        self.assertIn("recent_activities", response.data)

    def test_dashboard_variant_points_and_levels(self):
        """Testuje dane dla użytkownika w wariancie 'Punkty i Poziomy'."""
        # Przypisujemy użytkownika do odpowiedniego wariantu
        GamificationUserAssignment.objects.create(user=self.user, variant=self.variant_points)
        UserExperience.objects.create(user=self.user, total_xp=50, current_level=self.level1, xp_to_next_level=50)
        
        self.client.force_authenticate(user=self.user)
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        gamification_data = response.data["gamification"]
        
        self.assertEqual(gamification_data["variant_type"], VariantType.POINTS_AND_LEVELS)
        self.assertEqual(gamification_data["current_level"], 1)
        self.assertEqual(gamification_data["xp_current"], 50)
        self.assertEqual(gamification_data["total_xp"], 50)
        self.assertEqual(gamification_data["xp_for_current_level"], 0)
        self.assertEqual(gamification_data["xp_for_next_level"], 100)
        self.assertEqual(gamification_data["xp_needed"], 50)
        self.assertEqual(gamification_data["progress_percent"], 50)

    def test_dashboard_variant_badges_and_achievements(self):
        """Testuje dane dla użytkownika w wariancie 'Odznaki i Osiągnięcia'."""
        GamificationUserAssignment.objects.create(user=self.user, variant=self.variant_badges)
        UserBadge.objects.create(user=self.user, badge=self.badge)

        self.client.force_authenticate(user=self.user)
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        gamification_data = response.data["gamification"]
        
        self.assertEqual(gamification_data["variant_type"], VariantType.BADGES_AND_ACHIEVEMENTS)
        self.assertEqual(len(gamification_data["recent_badges"]), 1)
        self.assertEqual(gamification_data["recent_badges"][0]["name"], "Odznaka Testowa")

    def test_dashboard_variant_narrative_journey(self):
        """Testuje dane dla użytkownika w wariancie 'Narracyjna Podróż'."""
        GamificationUserAssignment.objects.create(user=self.user, variant=self.variant_narrative)
        UserStoryProgress.objects.create(
            user=self.user,
            current_chapter=self.chapter1,
            progress_in_chapter={"percent": 50},
        )

        self.client.force_authenticate(user=self.user)
        response = self.client.get(self.url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        gamification_data = response.data["gamification"]
        
        self.assertEqual(gamification_data["variant_type"], VariantType.NARRATIVE_JOURNEY)
        self.assertIn("story_progress", gamification_data)
        story_progress = gamification_data["story_progress"]
        self.assertEqual(story_progress["current_chapter"]["chapter_number"], 1)
        self.assertEqual(story_progress["current_chapter"]["title"], "Początek")
        self.assertEqual(story_progress["progress_in_chapter"]["percent"], 50)
