from unittest.mock import patch

from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from gamification.models import (
    ExperienceLevel,
    UserExperience,
    AchievementBadge,
    UserBadge,
    StoryChapter,
    UserStoryProgress,
)
from gamification.services import ACTION_REWARDS
from onboarding.models import (
    GamificationVariant,
    GamificationUserAssignment,
    VariantType,
    Path,
    UserPathSelection
)
from analytics.models import ActivityType, UserActivity
from django.db.models import Q


API_URL = "/api/v1/tools/ai-journal/"


class PointsAndLevelsVariantTest(APITestCase):
    fixtures = ['onboarding/fixtures/initial_paths_variants.json']

    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(
            email="points@example.com", username="points_user", password="pass1234"
        )

        # Przypisanie użytkownika do ścieżki
        self.path = Path.objects.get(code_name="OAZA_SPOKOJU")
        UserPathSelection.objects.create(user=self.user, path=self.path)

        # Poziomy XP: Poziom 1 (0 XP), Poziom 2 (50 XP)
        self.level1 = ExperienceLevel.objects.create(
            level_number=1, required_xp=0, name="Poziom 1"
        )
        self.level2 = ExperienceLevel.objects.create(
            level_number=2, required_xp=50, name="Poziom 2"
        )

        # Wariant: Punkty i poziomy
        variant = GamificationVariant.objects.get(
            variant_type=VariantType.POINTS_AND_LEVELS
        )
        GamificationUserAssignment.objects.create(user=self.user, variant=variant)

        # Autoryzacja API
        self.client.force_authenticate(user=self.user)

    def test_xp_award_for_different_tools_and_reflection_bonus(self):
        navigator_config = ACTION_REWARDS["AI_TOOL_NAVIGATOR_SPOKOJU"]
        trener_config = ACTION_REWARDS["AI_TOOL_TRENER_PEWNOSCI"]

        with patch("tools.views.get_ai_response", return_value={"pytanie": "..."}):
            first_response = self.client.post(
                API_URL,
                {"tool_type": "NAVIGATOR_SPOKOJU", "user_input": "krotki wpis"},
                format="json",
            )
            self.assertEqual(first_response.status_code, 201)

            experience = UserExperience.objects.get(user=self.user)
            xp_after_first = experience.total_xp
            self.assertEqual(xp_after_first, navigator_config["base_xp"])

            long_reflection = "d" * 160
            second_response = self.client.post(
                API_URL,
                {"tool_type": "TRENER_PEWNOSCI", "user_input": long_reflection},
                format="json",
            )
            self.assertEqual(second_response.status_code, 201)

            experience.refresh_from_db()
            xp_after_second = experience.total_xp

        expected_total = (
            navigator_config["base_xp"]
            + trener_config["base_xp"]
            + trener_config.get("deep_reflection_bonus_xp", 0)
        )
        self.assertEqual(xp_after_second, expected_total)
        self.assertEqual(
            xp_after_second - xp_after_first,
            trener_config["base_xp"] + trener_config.get("deep_reflection_bonus_xp", 0),
        )

    def test_xp_award_and_level_up(self):
        prev_xp = 0
        with patch("tools.views.get_ai_response", return_value={"pytanie": "..."}):
            for i in range(5):
                resp = self.client.post(
                    API_URL,
                    {"tool_type": "NAVIGATOR_SPOKOJU", "user_input": "krotki"},
                    format="json",
                )
                self.assertEqual(resp.status_code, 201)

                exp = UserExperience.objects.get(user=self.user)
                self.assertGreater(exp.total_xp, prev_xp)
                prev_xp = exp.total_xp

        exp.refresh_from_db()
        self.assertEqual(exp.current_level.level_number, 2)
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user, activity_type=ActivityType.LEVEL_UP
            ).exists()
        )


class BadgesVariantTest(APITestCase):
    fixtures = ['onboarding/fixtures/initial_paths_variants.json']

    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(
            email="badges@example.com", username="badges_user", password="pass1234"
        )

        self.path = Path.objects.get(code_name="PEWNY_KROK") # Odznaka dotyczy Trenera Pewności
        UserPathSelection.objects.create(user=self.user, path=self.path)

        variant = GamificationVariant.objects.get(
            variant_type=VariantType.BADGES_AND_ACHIEVEMENTS
        )
        GamificationUserAssignment.objects.create(user=self.user, variant=variant)

        self.badge = AchievementBadge.objects.create(
            path=self.path,
            code_name="TRENER_PEWNOSCI_START",
            display_name="Trener Pewności – start",
            description="Za 2 wpisy w Trenerze Pewności",
            criteria={"ai_tool_type": "TRENER_PEWNOSCI", "type": "count", "threshold": 2},
        )

        self.client.force_authenticate(user=self.user)

    def test_badge_is_awarded(self):
        self.assertFalse(UserBadge.objects.filter(user=self.user).exists())
        self.assertFalse(
            UserActivity.objects.filter(
                user=self.user, activity_type=ActivityType.BADGE_EARNED
            ).exists()
        )

        with patch("tools.views.get_ai_response", return_value={"pytanie": "..."}):
            first_resp = self.client.post(
                API_URL,
                {"tool_type": "TRENER_PEWNOSCI", "user_input": "pierwszy wpis"},
                format="json",
            )
            self.assertEqual(first_resp.status_code, 201)
            self.assertFalse(
                UserBadge.objects.filter(user=self.user, badge=self.badge).exists()
            )
            self.assertFalse(
                UserActivity.objects.filter(
                    user=self.user, activity_type=ActivityType.BADGE_EARNED
                ).exists()
            )

            second_resp = self.client.post(
                API_URL,
                {"tool_type": "TRENER_PEWNOSCI", "user_input": "drugi wpis"},
                format="json",
            )
            self.assertEqual(second_resp.status_code, 201)

        self.assertTrue(
            UserBadge.objects.filter(user=self.user, badge=self.badge).exists()
        )
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user, activity_type=ActivityType.BADGE_EARNED
            ).exists()
        )


class NarrativeVariantTest(APITestCase):
    fixtures = ['onboarding/fixtures/initial_paths_variants.json']

    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(
            email="narrative@example.com", username="narr_user", password="pass1234"
        )

        self.path = Path.objects.get(code_name="SZTUKA_OPTYMIZMU") 
        UserPathSelection.objects.create(user=self.user, path=self.path)

        variant = GamificationVariant.objects.get(
            variant_type=VariantType.NARRATIVE_JOURNEY
        )
        GamificationUserAssignment.objects.create(user=self.user, variant=variant)

        self.chapter1 = StoryChapter.objects.create(
            path=self.path,
            chapter_number=1,
            title="Start",
            description="Początek",
            unlock_criteria={},
        )
        self.chapter2 = StoryChapter.objects.create(
            path=self.path,
            chapter_number=2,
            title="Krok 2",
            description="Drugi etap",
            unlock_criteria={"ai_tool_type": "KULTYWATOR_NADZIEI", "count": 1},
        )

        UserStoryProgress.objects.create(user=self.user, current_chapter=self.chapter1)

        self.client.force_authenticate(user=self.user)

    def test_narrative_progress_is_made(self):
        progress = UserStoryProgress.objects.get(user=self.user)
        self.assertEqual(progress.current_chapter, self.chapter1)

        with patch("tools.views.get_ai_response", return_value={"pytanie": "..."}):
            first_resp = self.client.post(
                API_URL,
                {"tool_type": "TRANSFORMATOR_ZMARTWIEN", "user_input": "krotki"},
                format="json",
            )
            self.assertEqual(first_resp.status_code, 201)

            progress.refresh_from_db()
            self.assertEqual(progress.current_chapter, self.chapter1)

            second_resp = self.client.post(
                API_URL,
                {"tool_type": "KULTYWATOR_NADZIEI", "user_input": "krotki"},
                format="json",
            )
            self.assertEqual(second_resp.status_code, 201)

        progress.refresh_from_db()
        self.assertEqual(progress.current_chapter, self.chapter2)
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user, activity_type=ActivityType.STORY_PROGRESS
            ).exists()
        )
