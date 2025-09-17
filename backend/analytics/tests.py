from datetime import date, datetime, time, timedelta

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from django.utils import timezone
from freezegun import freeze_time
from rest_framework import status
from rest_framework.test import APIClient, APITestCase

from analytics.models import ActivityType, ResearchMetrics, UserActivity
from analytics.tasks import calculate_weekly_metrics_for_user
from gamification.models import UserExperience
from onboarding.models import (
    GamificationUserAssignment,
    GamificationVariant,
    Path,
    UserPathSelection,
    VariantType,
)
from tools.models import AIJournalEntry

User = get_user_model()


class LogActivityViewAIDetoxTests(APITestCase):
    fixtures = [
        "initial_paths_variants.json",
        "initial_gamification_data.json",
    ]

    def setUp(self):
        self.user = User.objects.create_user(
            email="detox@example.com",
            username="detox",
            password="StrongPass123!",
        )
        self.path = Path.objects.get(code_name="OAZA_SPOKOJU")
        self.variant = GamificationVariant.objects.get(
            variant_type=VariantType.POINTS_AND_LEVELS
        )
        UserPathSelection.objects.create(user=self.user, path=self.path)
        GamificationUserAssignment.objects.create(user=self.user, variant=self.variant)

        self.url = reverse("analytics-log")
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def test_ai_tool_session_completed_below_threshold_does_not_award_xp(self):
        payload = {
            "activity_type": ActivityType.AI_TOOL_SESSION_COMPLETED,
            "activity_data": {
                "source": "detox_zone",
                "preset": "calm_rain",
                "planned_seconds": 300,
                "actual_seconds": 45,
            },
        }

        response = self.client.post(self.url, payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["xp_earned"], 0)

        activity = UserActivity.objects.get(activity_type=ActivityType.AI_TOOL_SESSION_COMPLETED)
        self.assertEqual(activity.xp_earned, 0)
        self.assertEqual(activity.activity_data["actual_seconds"], 45)
        self.assertFalse(activity.activity_data["reward_threshold_met"])
        self.assertEqual(activity.activity_data["source"], "detox_zone")

        with self.assertRaises(UserExperience.DoesNotExist):
            UserExperience.objects.get(user=self.user)

    def test_ai_tool_session_completed_awards_xp_when_threshold_met(self):
        payload = {
            "activity_type": ActivityType.AI_TOOL_SESSION_COMPLETED,
            "activity_data": {
                "source": "detox_zone",
                "preset": "deep_focus",
                "planned_seconds": 600,
                "actual_seconds": 90,
            },
        }

        response = self.client.post(self.url, payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["xp_earned"], 10)

        activity = UserActivity.objects.get(activity_type=ActivityType.AI_TOOL_SESSION_COMPLETED)
        self.assertEqual(activity.xp_earned, 10)
        self.assertTrue(activity.activity_data["reward_threshold_met"])
        self.assertEqual(activity.activity_data["actual_seconds"], 90)
        self.assertEqual(activity.activity_data["rewarded_xp"], 10)

        experience = UserExperience.objects.get(user=self.user)
        self.assertEqual(experience.total_xp, 10)


class CalculateWeeklyMetricsTaskTests(TestCase):
    fixtures = [
        "initial_paths_variants.json",
        "initial_gamification_data.json",
    ]

    def setUp(self):
        self.user = User.objects.create_user(
            email="metrics@example.com",
            username="metrics",
            password="StrongPass123!",
        )
        self.path = Path.objects.get(code_name="OAZA_SPOKOJU")
        self.variant = GamificationVariant.objects.get(
            variant_type=VariantType.POINTS_AND_LEVELS
        )
        UserPathSelection.objects.create(user=self.user, path=self.path)
        GamificationUserAssignment.objects.create(user=self.user, variant=self.variant)

    def _set_created_at(self, queryset, target_date):
        aware_dt = timezone.make_aware(datetime.combine(target_date, time(12, 0)))
        queryset.update(created_at=aware_dt)

    def _create_journal_entry(self, entry_date, tool_type, metadata=None):
        entry = AIJournalEntry.objects.create(
            user=self.user,
            tool_type=tool_type,
            user_input="To jest przykładowy wpis AI.",
            session_metadata=metadata,
        )
        self._set_created_at(AIJournalEntry.objects.filter(pk=entry.pk), entry_date)
        return AIJournalEntry.objects.get(pk=entry.pk)

    def _create_user_activity(self, activity_date):
        activity = UserActivity.objects.create(
            user=self.user,
            activity_type=ActivityType.AI_RESPONSE_GENERATED,
            path=self.path,
            variant=self.variant,
        )
        self._set_created_at(UserActivity.objects.filter(pk=activity.pk), activity_date)
        return UserActivity.objects.get(pk=activity.pk)

    @freeze_time("2024-05-10")
    def test_calculate_weekly_metrics_aggregates_ai_journal_entries(self):
        # Aktywność użytkownika w trzech różnych dniach
        self._create_user_activity(date(2024, 5, 10))
        self._create_user_activity(date(2024, 5, 9))
        self._create_user_activity(date(2024, 5, 5))

        # Wpisy AIJournalEntry w obrębie ostatnich 7 dni
        self._create_journal_entry(
            date(2024, 5, 10),
            AIJournalEntry.ToolType.NAVIGATOR_SPOKOJU,
            metadata={"stress_before": 8, "stress_after": 4},
        )
        self._create_journal_entry(
            date(2024, 5, 9),
            AIJournalEntry.ToolType.NAVIGATOR_SPOKOJU,
            metadata={"stress_before": 6, "stress_after": 5},
        )
        self._create_journal_entry(
            date(2024, 5, 8),
            AIJournalEntry.ToolType.TRENER_PEWNOSCI,
            metadata={"confidence_boost": 6},
        )
        self._create_journal_entry(
            date(2024, 5, 5),
            AIJournalEntry.ToolType.KULTYWATOR_NADZIEI,
            metadata={"optimism_level": 3},
        )

        # Wpis spoza zakresu 7 dni nie powinien mieć wpływu na metryki
        self._create_journal_entry(
            date(2024, 5, 1),
            AIJournalEntry.ToolType.NAVIGATOR_SPOKOJU,
            metadata={"stress_before": 9, "stress_after": 2},
        )

        calculate_weekly_metrics_for_user.run(self.user.id)

        today = timezone.localdate()
        metrics = ResearchMetrics.objects.get(user=self.user, period_end=today)

        self.assertEqual(metrics.total_entries, 4)
        self.assertEqual(metrics.days_active, 3)
        self.assertEqual(metrics.total_sessions, 3)
        self.assertAlmostEqual(metrics.regularity_index, 3 / 7)
        self.assertAlmostEqual(metrics.engagement_depth, 4 / 3)

        self.assertAlmostEqual(metrics.avg_stress_reduction, 2.5)
        self.assertAlmostEqual(metrics.avg_confidence_boost, 6.0)
        self.assertAlmostEqual(metrics.avg_optimism_increase, 3.0)

        feature_usage = metrics.feature_usage
        self.assertEqual(feature_usage[AIJournalEntry.ToolType.NAVIGATOR_SPOKOJU], 2)
        self.assertEqual(feature_usage[AIJournalEntry.ToolType.TRENER_PEWNOSCI], 1)
        self.assertEqual(feature_usage[AIJournalEntry.ToolType.KULTYWATOR_NADZIEI], 1)
        self.assertEqual(feature_usage[AIJournalEntry.ToolType.TRANSFORMATOR_ZMARTWIEN], 0)

        expected_start = today - timedelta(days=6)
        self.assertEqual(metrics.period_start, expected_start)

    @freeze_time("2024-05-10")
    def test_calculate_weekly_metrics_handles_missing_session_metadata(self):
        # Minimalna aktywność, aby zadanie nie zakończyło się przedwcześnie
        self._create_user_activity(date(2024, 5, 10))

        self._create_journal_entry(
            date(2024, 5, 9),
            AIJournalEntry.ToolType.NAVIGATOR_SPOKOJU,
            metadata=None,
        )
        self._create_journal_entry(
            date(2024, 5, 8),
            AIJournalEntry.ToolType.TRENER_PEWNOSCI,
            metadata={},
        )
        self._create_journal_entry(
            date(2024, 5, 7),
            AIJournalEntry.ToolType.KULTYWATOR_NADZIEI,
            metadata={"note": "brak danych"},
        )

        calculate_weekly_metrics_for_user.run(self.user.id)

        today = timezone.localdate()
        metrics = ResearchMetrics.objects.get(user=self.user, period_end=today)

        self.assertIsNone(metrics.avg_stress_reduction)
        self.assertIsNone(metrics.avg_confidence_boost)
        self.assertIsNone(metrics.avg_optimism_increase)
        self.assertEqual(metrics.total_entries, 3)
