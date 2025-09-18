from types import SimpleNamespace

from django.contrib.auth import get_user_model
from django.test import TestCase

from gamification.models import ExperienceLevel, UserExperience
from gamification.services import ACTION_REWARDS, process_activity, add_experience
from onboarding.models import GamificationVariant, GamificationUserAssignment, VariantType
from analytics.models import ActivityType, UserActivity


class ProcessActivityPointsVariantTest(TestCase):
    def setUp(self):
        self.User = get_user_model()
        self.variant, _ = GamificationVariant.objects.get_or_create(
            variant_type=VariantType.POINTS_AND_LEVELS,
            defaults={
                "display_name": "Points",
                "description": "",
                "config": {},
                "is_active": True,
            },
        )
        self.level1, _ = ExperienceLevel.objects.get_or_create(
            level_number=1,
            defaults={"required_xp": 0, "name": "Start"},
        )
        ExperienceLevel.objects.get_or_create(
            level_number=2,
            defaults={"required_xp": 50, "name": "Next"},
        )

    def create_user(self, suffix: str):
        user = self.User.objects.create_user(
            email=f"points_{suffix}@example.com",
            username=f"points_{suffix}",
            password="pass1234",
        )
        GamificationUserAssignment.objects.get_or_create(user=user, variant=self.variant)
        return user

    def test_ai_tool_awards_base_xp(self):
        user = self.create_user("base")
        instance = SimpleNamespace(user_input="krótki tekst")

        result = process_activity(user, "AI_TOOL_NAVIGATOR_SPOKOJU", instance=instance)
        xp_awarded = result.get('xp_awarded', 0)

        self.assertEqual(xp_awarded, ACTION_REWARDS["AI_TOOL_NAVIGATOR_SPOKOJU"]["base_xp"])
        experience = UserExperience.objects.get(user=user)
        self.assertEqual(experience.total_xp, xp_awarded)

    def test_deep_reflection_bonus_is_added(self):
        user = self.create_user("deep")
        base_config = ACTION_REWARDS["AI_TOOL_TRENER_PEWNOSCI"]
        long_input = "*" * base_config["min_length_for_bonus"]
        instance = SimpleNamespace(user_input=long_input)

        result = process_activity(user, "AI_TOOL_TRENER_PEWNOSCI", instance=instance)
        xp_awarded = result.get('xp_awarded', 0)

        expected = base_config["base_xp"] + base_config["deep_reflection_bonus_xp"]
        self.assertEqual(xp_awarded, expected)
        experience = UserExperience.objects.get(user=user)
        self.assertEqual(experience.total_xp, expected)

    def test_feedback_action_awards_points(self):
        user = self.create_user("feedback")

        result = process_activity(user, "AI_FEEDBACK_GIVEN")
        xp_awarded = result.get('xp_awarded', 0)

        self.assertEqual(xp_awarded, ACTION_REWARDS["AI_FEEDBACK_GIVEN"]["base_xp"])
        experience = UserExperience.objects.get(user=user)
        self.assertEqual(experience.total_xp, xp_awarded)

    def test_no_assignment_results_in_zero_xp(self):
        user = self.User.objects.create_user(
            email="noassign@example.com",
            username="noassign",
            password="pass1234",
        )

        result = process_activity(user, "AI_TOOL_NAVIGATOR_SPOKOJU")

        self.assertEqual(result.get('xp_awarded', 0), 0)
        self.assertFalse(UserExperience.objects.filter(user=user).exists())

    def test_add_experience_logs_level_up(self):
        user = self.create_user("levelup")
        experience = UserExperience.objects.create(
            user=user,
            current_level=self.level1,
            total_xp=0,
            xp_to_next_level=50,
        )

        updated = add_experience(user, 60)

        self.assertIsNotNone(updated)
        self.assertGreaterEqual(updated.current_level.level_number, 2)
        self.assertTrue(
            UserActivity.objects.filter(
                user=user,
                activity_type=ActivityType.LEVEL_UP,
            ).exists()
        )
