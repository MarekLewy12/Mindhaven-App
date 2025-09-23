from unittest.mock import patch

from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from onboarding.models import (
    GamificationVariant,
    GamificationUserAssignment,
    VariantType,
)
from gamification.models import ExperienceLevel, UserExperience
from analytics.models import ActivityType, UserActivity
from tools.models import AIJournalEntry, GratitudeJournalEntry


class AIJournalEntryViewSetTestCase(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(
            email="toolstest@example.com",
            username="tooltester",
            password="secret123",
        )

        self.variant, _ = GamificationVariant.objects.get_or_create(
            variant_type=VariantType.POINTS_AND_LEVELS,
            defaults={
                "display_name": "Points",
                "description": "",
                "config": {},
                "is_active": True,
            },
        )
        GamificationUserAssignment.objects.get_or_create(user=self.user, variant=self.variant)

        self.level1, _ = ExperienceLevel.objects.get_or_create(
            level_number=1,
            defaults={"required_xp": 0, "name": "Start"},
        )
        ExperienceLevel.objects.get_or_create(
            level_number=2,
            defaults={"required_xp": 50, "name": "Level 2"},
        )

        self.client.force_authenticate(self.user)

    @patch("tools.views.get_ai_response", return_value={"toolkit": "result"})
    def test_respond_awards_xp_when_session_completed(self, mocked_ai):
        entry = AIJournalEntry.objects.create(
            user=self.user,
            tool_type=AIJournalEntry.ToolType.NAVIGATOR_SPOKOJU,
            user_input="start",
            diagnostic_summary={"summary": "data"},
            cognitive_distortion_identified="catastrophizing",
            reframing_challenge_data={"challenge": "value"},
            current_stage=AIJournalEntry.ConversationStage.ASSISTANCE,
        )

        url = reverse("ai-journal-respond", args=[entry.id])
        response = self.client.post(url, {"response": "final reply"}, format="json")

        self.assertEqual(response.status_code, 200)
        experience = UserExperience.objects.get(user=self.user)
        self.assertEqual(experience.total_xp, 35)
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user,
                activity_type=ActivityType.AI_TOOL_SESSION_COMPLETED,
            ).exists()
        )
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user,
                activity_type=ActivityType.AI_RESPONSE_GENERATED,
                activity_data__stage='stage_3_toolkit_composition',
            ).exists()
        )
        mocked_ai.assert_called_once()

    def test_complete_session_awards_xp_for_feedback(self):
        entry = AIJournalEntry.objects.create(
            user=self.user,
            tool_type=AIJournalEntry.ToolType.NAVIGATOR_SPOKOJU,
            user_input="content",
            diagnostic_summary={"summary": "data"},
            current_stage=AIJournalEntry.ConversationStage.TOOLKIT,
        )

        url = reverse("ai-journal-complete-session", args=[entry.id])
        response = self.client.post(
            url,
            {"session_feedback": "HELPFUL"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        experience = UserExperience.objects.get(user=self.user)
        self.assertEqual(experience.total_xp, 5)
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user,
                activity_type=ActivityType.AI_FEEDBACK_GIVEN,
                activity_data__feedback="HELPFUL",
            ).exists()
        )

    def test_complete_session_rejects_invalid_feedback(self):
        entry = AIJournalEntry.objects.create(
            user=self.user,
            tool_type=AIJournalEntry.ToolType.NAVIGATOR_SPOKOJU,
            user_input="content",
            diagnostic_summary={"summary": "data"},
            current_stage=AIJournalEntry.ConversationStage.TOOLKIT,
        )

        url = reverse("ai-journal-complete-session", args=[entry.id])
        response = self.client.post(
            url,
            {"session_feedback": "INVALID"},
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(
            UserActivity.objects.filter(
                user=self.user,
                activity_type=ActivityType.AI_FEEDBACK_GIVEN,
            ).exists()
        )

class GratitudeJournalViewSetTestCase(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(
            email="gratitude@example.com",
            username="gratitude",
            password="secret123",
        )

        self.variant, _ = GamificationVariant.objects.get_or_create(
            variant_type=VariantType.POINTS_AND_LEVELS,
            defaults={
                "display_name": "Points",
                "description": "",
                "config": {},
                "is_active": True,
            },
        )
        GamificationUserAssignment.objects.get_or_create(user=self.user, variant=self.variant)

        self.level1, _ = ExperienceLevel.objects.get_or_create(
            level_number=1,
            defaults={"required_xp": 0, "name": "Start"},
        )
        next_level, _ = ExperienceLevel.objects.get_or_create(
            level_number=2,
            defaults={"required_xp": 50, "name": "Level 2"},
        )

        UserExperience.objects.get_or_create(
            user=self.user,
            defaults={
                'current_level': self.level1,
                'total_xp': 0,
                'xp_to_next_level': next_level.required_xp if next_level else 0,
            }
        )

        self.client.force_authenticate(self.user)

    @patch('tools.views.get_ai_response', return_value={'question': 'Jak się czujesz dziś?'})
    def test_create_entry_awards_base_xp(self, mocked_ai):
        url = reverse('gratitude-journal-list')
        payload = {'content': 'Dziś jestem wdzięczny za spokojny poranek.'}

        response = self.client.post(url, payload, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        experience = UserExperience.objects.get(user=self.user)
        self.assertEqual(experience.total_xp, 10)
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user,
                activity_type=ActivityType.GRATITUDE_JOURNAL_ENTRY_CREATED,
            ).exists()
        )
        mocked_ai.assert_called_once()

    @patch('tools.views.get_ai_response', return_value={'question': 'Co jeszcze zauważasz?'})
    def test_create_entry_awards_bonus_xp_for_long_content(self, mocked_ai):
        url = reverse('gratitude-journal-list')
        payload = {'content': 'A' * 160}

        response = self.client.post(url, payload, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        experience = UserExperience.objects.get(user=self.user)
        self.assertEqual(experience.total_xp, 15)
        mocked_ai.assert_called_once()

    def test_answer_question_awards_xp_for_first_answer(self):
        entry = GratitudeJournalEntry.objects.create(
            user=self.user,
            content='Wdzięczność za wsparcie przyjaciół.',
            ai_question='Jak możesz to świętować?',
        )

        url = reverse('gratitude-journal-answer-question', args=[entry.id])
        response = self.client.post(url, {'response': 'Opowiem bliskim o swojej wdzięczności.'}, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        experience = UserExperience.objects.get(user=self.user)
        self.assertEqual(experience.total_xp, 6)

    def test_answer_question_does_not_award_xp_for_second_answer(self):
        entry = GratitudeJournalEntry.objects.create(
            user=self.user,
            content='Wdzięczność za zdrowie.',
            ai_question='Co dzięki temu czujesz?',
            user_response_to_ai='Już odpowiedziałem.',
        )

        url = reverse('gratitude-journal-answer-question', args=[entry.id])
        response = self.client.post(url, {'response': 'To wciąż wiele dla mnie znaczy.'}, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        experience = UserExperience.objects.get(user=self.user)
        self.assertEqual(experience.total_xp, 0)

