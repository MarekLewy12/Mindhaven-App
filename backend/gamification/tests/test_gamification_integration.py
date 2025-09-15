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
from onboarding.models import GamificationVariant, GamificationUserAssignment, VariantType
from analytics.models import ActivityType, UserActivity


API_URL = "/api/v1/tools/ai-journal/"


class PointsAndLevelsVariantTest(APITestCase):
    fixtures = ['onboarding/fixtures/initial_paths_variants.json']
    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(
            email="points@example.com", username="points_user", password="pass1234"
        )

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

    def test_xp_award_and_level_up(self):
        prev_xp = 0
        # Zamockuj odpowiedź AI, aby endpoint działał bez sieci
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

        variant = GamificationVariant.objects.get(
            variant_type=VariantType.BADGES_AND_ACHIEVEMENTS
        )
        GamificationUserAssignment.objects.create(user=self.user, variant=variant)

        # Odznaka: 2 wpisy w TRENER_PEWNOSCI
        self.badge = AchievementBadge.objects.create(
            code_name="TRENER_PEWNOSCI_START",
            display_name="Trener Pewności – start",
            description="Za 2 wpisy w Trenerze Pewności",
            criteria={"ai_tool_type": "TRENER_PEWNOSCI", "type": "count", "threshold": 2},
        )

        self.client.force_authenticate(user=self.user)

    def test_badge_is_awarded(self):
        with patch("tools.views.get_ai_response", return_value={"pytanie": "..."}):
            # 2 żądania na TRENER_PEWNOSCI
            for _ in range(2):
                resp = self.client.post(
                    API_URL,
                    {"tool_type": "TRENER_PEWNOSCI", "user_input": "krotki"},
                    format="json",
                )
                self.assertEqual(resp.status_code, 201)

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

        variant = GamificationVariant.objects.get(
            variant_type=VariantType.NARRATIVE_JOURNEY
        )
        GamificationUserAssignment.objects.create(user=self.user, variant=variant)

        # Rozdziały: 1 (start), 2 (odblokowanie po 1 wpisie w KULTYWATOR_NADZIEI)
        self.chapter1 = StoryChapter.objects.create(
            chapter_number=1,
            title="Start",
            description="Początek",
            unlock_criteria={},
        )
        self.chapter2 = StoryChapter.objects.create(
            chapter_number=2,
            title="Krok 2",
            description="Drugi etap",
            unlock_criteria={"ai_tool_type": "KULTYWATOR_NADZIEI", "count": 1},
        )

        # Ustaw początkowy postęp na Rozdział 1
        UserStoryProgress.objects.create(user=self.user, current_chapter=self.chapter1)

        self.client.force_authenticate(user=self.user)

    def test_narrative_progress_is_made(self):
        # Początek: Rozdział 1
        progress = UserStoryProgress.objects.get(user=self.user)
        self.assertEqual(progress.current_chapter, self.chapter1)

        with patch("tools.views.get_ai_response", return_value={"pytanie": "..."}):
            resp = self.client.post(
                API_URL,
                {"tool_type": "KULTYWATOR_NADZIEI", "user_input": "krotki"},
                format="json",
            )
            self.assertEqual(resp.status_code, 201)

        progress.refresh_from_db()
        self.assertEqual(progress.current_chapter, self.chapter2)
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user, activity_type=ActivityType.STORY_PROGRESS
            ).exists()
        )
