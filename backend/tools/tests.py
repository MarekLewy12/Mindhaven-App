import json
from unittest.mock import patch, MagicMock
from datetime import timedelta

from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase
from django.utils import timezone
from django.db import IntegrityError

from onboarding.models import (
    GamificationVariant,
    GamificationUserAssignment,
    VariantType,
)
from onboarding.models import Path, UserPathSelection
from gamification.models import ExperienceLevel, UserExperience
from analytics.models import ActivityType, UserActivity
from tools.models import AIJournalEntry, GratitudeJournalEntry, PathChatSession, AIMemoryFragment
from tools.tasks import (
    distill_chat_session_memory,
    close_inactive_chat_sessions,
    _parse_fragment_response,
)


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

    @patch("tools.conversation_services.get_ai_response", return_value={"toolkit": "result"})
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


class PathChatSessionTests(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(
            email="chat@example.com",
            username="chatuser",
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

        UserExperience.objects.get_or_create(
            user=self.user,
            defaults={'current_level': self.level1, 'total_xp': 0, 'xp_to_next_level': 50},
        )

        self.path, _ = Path.objects.get_or_create(
            code_name='TEST_PATH',
            defaults={'display_name': 'Test Path', 'description': 'Test description'},
        )

        UserPathSelection.objects.get_or_create(user=self.user, path=self.path)

        self.client.force_authenticate(self.user)

    @patch('tools.views.AIServiceFactory.create_service')
    def test_path_chat_creates_session_and_returns_reply(self, mock_factory):
        mock_service = MagicMock()
        mock_service.generate_response.return_value = 'Odpowiedź AI'
        mock_factory.return_value = mock_service

        url = reverse('path-chat')
        response = self.client.post(url, {'message': 'Cześć', 'path_code': 'TEST_PATH'}, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        payload = response.json()
        self.assertIn('session_id', payload)
        self.assertIn('reply', payload)

        session = PathChatSession.objects.get(id=payload['session_id'])
        self.assertEqual(session.status, PathChatSession.Status.ACTIVE)
        self.assertEqual(len(session.messages), 2)

        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user,
                activity_type=ActivityType.PATH_CHAT_MESSAGE_SENT,
                activity_data__role='user',
            ).exists()
        )
        mock_factory.assert_called_once()
        args, _ = mock_service.generate_response.call_args
        self.assertEqual(len(args), 2)
        self.assertTrue(all(isinstance(arg, str) for arg in args))

    def test_path_chat_rejects_unknown_path_code(self):
        url = reverse('path-chat')
        response = self.client.post(
            url,
            {'message': 'Cześć', 'path_code': 'NIEISTNIEJACY'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        payload = response.json()
        self.assertIn('detail', payload)

    def test_path_chat_requires_assigned_path(self):
        User = get_user_model()
        no_path_user = User.objects.create_user(
            email="nopatha@example.com",
            username="nopatha",
            password="secret123",
        )
        self.client.force_authenticate(no_path_user)

        url = reverse('path-chat')
        response = self.client.post(url, {'message': 'Cześć'}, format='json')

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        payload = response.json()
        self.assertIn('detail', payload)

        self.client.force_authenticate(self.user)

    @patch('tools.views.distill_chat_session_memory.delay')
    def test_end_session_with_distillation_marks_session(self, mock_delay):
        session = PathChatSession.objects.create(user=self.user, path_code='TEST_PATH')

        url = reverse('path-chat-end')
        response = self.client.post(
            url,
            {'session_id': str(session.id), 'should_distill': True},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        session.refresh_from_db()
        self.assertEqual(session.status, PathChatSession.Status.CLOSED_FOR_DISTILLATION)
        self.assertIsNotNone(session.distillation_requested_at)
        mock_delay.assert_called_once_with(str(session.id))
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user,
                activity_type=ActivityType.PATH_CHAT_SESSION_MARKED_FOR_DISTILLATION,
            ).exists()
        )

    def test_end_session_without_distillation(self):
        session = PathChatSession.objects.create(user=self.user, path_code='TEST_PATH')

        url = reverse('path-chat-end')
        response = self.client.post(url, {'session_id': str(session.id)}, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        session.refresh_from_db()
        self.assertEqual(session.status, PathChatSession.Status.CLOSED_BY_USER)
        self.assertIsNotNone(session.closed_at)
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user,
                activity_type=ActivityType.PATH_CHAT_SESSION_ENDED,
            ).exists()
        )

    def test_parse_fragment_response_handles_single_dict(self):
        payload = {'type': 'insight', 'summary': 'To działa', 'details': 'Szczegóły'}
        fragments = _parse_fragment_response(payload)
        self.assertEqual(len(fragments), 1)
        self.assertEqual(fragments[0]['summary'], 'To działa')

    @patch('tools.tasks.AIServiceFactory.create_service')
    def test_distill_chat_session_memory_creates_fragments_and_awards_xp(self, mock_factory):
        session = PathChatSession.objects.create(
            user=self.user,
            path_code='TEST_PATH',
            status=PathChatSession.Status.CLOSED_FOR_DISTILLATION,
            messages=[
                {'role': 'user', 'text': 'Czuję stres', 'ts': timezone.now().isoformat()},
                {'role': 'assistant', 'text': 'Spróbuj oddychać', 'ts': timezone.now().isoformat()},
            ],
        )
        session.closed_at = timezone.now()
        session.save()

        mock_service = MagicMock()
        mock_service.generate_response.return_value = json.dumps([
            {'type': 'insight', 'summary': 'Użytkownik dostrzega stres', 'details': 'Zauważa źródło stresu'}
        ])
        mock_factory.return_value = mock_service

        distill_chat_session_memory.run(str(session.id))

        session.refresh_from_db()
        self.assertEqual(session.status, PathChatSession.Status.DISTILLED)
        self.assertEqual(AIMemoryFragment.objects.filter(user=self.user).count(), 1)

        activity = UserActivity.objects.filter(
            user=self.user,
            activity_type=ActivityType.PATH_CHAT_SESSION_DISTILLED,
        ).first()
        self.assertIsNotNone(activity)
        experience = UserExperience.objects.get(user=self.user)
        self.assertEqual(experience.total_xp, 25)

    @patch('tools.views.distill_chat_session_memory.delay')
    def test_end_session_throttle_prevents_duplicate_enqueue(self, mock_delay):
        session = PathChatSession.objects.create(user=self.user, path_code='TEST_PATH')

        url = reverse('path-chat-end')
        first = self.client.post(
            url,
            {'session_id': str(session.id), 'should_distill': True},
            format='json',
        )
        self.assertEqual(first.status_code, status.HTTP_200_OK)
        session.refresh_from_db()
        self.assertEqual(mock_delay.call_count, 1)

        second = self.client.post(
            url,
            {'session_id': str(session.id), 'should_distill': True},
            format='json',
        )
        self.assertEqual(second.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertEqual(mock_delay.call_count, 1)
        payload = second.json()
        self.assertIn('cooldown_seconds', payload)

    @patch('tools.views.distill_chat_session_memory.delay')
    def test_end_session_idempotent_after_distillation(self, mock_delay):
        session = PathChatSession.objects.create(user=self.user, path_code='TEST_PATH')
        url = reverse('path-chat-end')

        self.client.post(
            url,
            {'session_id': str(session.id), 'should_distill': True},
            format='json',
        )
        self.assertEqual(mock_delay.call_count, 1)

        session.refresh_from_db()
        session.status = PathChatSession.Status.DISTILLED
        session.save(update_fields=['status'])

        second = self.client.post(
            url,
            {'session_id': str(session.id), 'should_distill': True},
            format='json',
        )
        self.assertEqual(second.status_code, status.HTTP_200_OK)
        self.assertEqual(mock_delay.call_count, 1)

    @patch('tools.views.AIServiceFactory.create_service')
    def test_path_chat_handles_integrity_error_on_session_create(self, mock_factory):
        mock_service = MagicMock()
        mock_service.generate_response.return_value = 'Odpowiedź AI'
        mock_factory.return_value = mock_service

        existing_session = PathChatSession.objects.create(user=self.user, path_code='TEST_PATH')

        def filter_side_effect(*args, **kwargs):
            if filter_side_effect.calls == 0:
                filter_side_effect.calls += 1
                return PathChatSession._base_manager.none()
            filter_side_effect.calls += 1
            return PathChatSession._base_manager.filter(*args, **kwargs)

        filter_side_effect.calls = 0

        with patch('tools.views.PathChatSession.objects.filter', side_effect=filter_side_effect), \
             patch('tools.views.PathChatSession.objects.create', side_effect=IntegrityError):
            url = reverse('path-chat')
            response = self.client.post(url, {'message': 'Cześć', 'path_code': 'TEST_PATH'}, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.json()['session_id'],
            str(existing_session.id),
        )
        self.assertEqual(
            PathChatSession.objects.filter(
                user=self.user,
                path_code='TEST_PATH',
                status=PathChatSession.Status.ACTIVE,
            ).count(),
            1,
        )

    def test_close_inactive_chat_sessions_marks_old_sessions(self):
        session = PathChatSession.objects.create(user=self.user, path_code='TEST_PATH')
        outdated = timezone.now() - timedelta(minutes=120)
        PathChatSession.objects.filter(id=session.id).update(last_updated_at=outdated)

        close_inactive_chat_sessions()

        session.refresh_from_db()
        self.assertEqual(session.status, PathChatSession.Status.CLOSED_INACTIVE)
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user,
                activity_type=ActivityType.PATH_CHAT_SESSION_AUTO_CLOSED,
            ).exists()
        )

class SuccessVaultViewSetTestCase(APITestCase):
    def setUp(self):
        """Przygotowujemy środowisko dla każdego testu."""
        User = get_user_model()

        self.user = User.objects.create_user(
            email="vault_user@example.com", username="vault_user", password="secret123"
        )

        self.path = Path.objects.create(code_name="TEST_PATH_FOR_VAULT", display_name="Ścieżka Testowa")
        
        UserPathSelection.objects.create(user=self.user, path=self.path)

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
        ExperienceLevel.objects.get_or_create(
            level_number=1,
            defaults={"required_xp": 0, "name": "Start"},
        )
        ExperienceLevel.objects.get_or_create(
            level_number=2,
            defaults={"required_xp": 50, "name": "Level 2"},
        )

        self.other_user = User.objects.create_user(
            email="other_user@example.com", username="other_user", password="secret123"
        )

        # kilka przykładowych fragmentów pamięci dla naszego użytkownika
        self.success_fragment = AIMemoryFragment.objects.create(
            user=self.user,
            path_code="PEWNY_KROK",
            memory_type=AIMemoryFragment.MemoryType.SUCCESS,
            summary="Ręcznie dodany sukces."
        )
        self.achievement_fragment = AIMemoryFragment.objects.create(
            user=self.user,
            path_code="PEWNY_KROK",
            memory_type=AIMemoryFragment.MemoryType.ACHIEVEMENT,
            summary="Automatyczne osiągnięcie."
        )
        # Ten fragment nie powinien pojawić się w Sejfie
        self.insight_fragment = AIMemoryFragment.objects.create(
            user=self.user,
            path_code="PEWNY_KROK",
            memory_type=AIMemoryFragment.MemoryType.INSIGHT,
            summary="Ważny wgląd, ale nie sukces."
        )

        # Fragment dla drugiego użytkownika - nie powinien być widoczny
        AIMemoryFragment.objects.create(
            user=self.other_user,
            path_code="OAZA_SPOKOJU",
            memory_type=AIMemoryFragment.MemoryType.SUCCESS,
            summary="Sukces innego użytkownika."
        )

        self.client.force_authenticate(user=self.user)
        self.url = reverse('success-vault-list')

    def test_list_success_vault_fragments(self):
        """Test: Czy GET zwraca tylko sukcesy i osiągnięcia zalogowanego użytkownika?"""
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # (SUCCESS i ACHIEVEMENT)
        self.assertEqual(len(response.data), 2)
        
        # czy typy się zgadzają?
        memory_types = {item['memory_type'] for item in response.data}
        self.assertIn('SUCCESS', memory_types)
        self.assertIn('ACHIEVEMENT', memory_types)
        self.assertNotIn('INSIGHT', memory_types)

        for item in response.data:
            self.assertIn('is_favorite', item)

    def test_list_orders_favorites_first(self):
        self.success_fragment.is_pinned = True
        self.success_fragment.save(update_fields=['is_pinned'])

        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data[0]['id'], self.success_fragment.id)
        self.assertTrue(response.data[0]['is_favorite'])

    def test_create_manual_success(self):
        """Test: Czy POST poprawnie tworzy nowy, ręczny sukces?"""
        payload = {
            "summary": "Udało mi się dzisiaj skończyć ważny raport.",
        }
        response = self.client.post(self.url, payload, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['summary'], payload['summary'])
        self.assertEqual(response.data['memory_type'], 'SUCCESS')
        self.assertEqual(response.data['source_tool'], 'MANUAL')
        self.assertEqual(response.data['xp_awarded'], 10)
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user,
                activity_type=ActivityType.SUCCESS_VAULT_MANUAL_ADDED,
            ).exists()
        )

        # Czy w bazie są 3 nowe sukcesy/osiągnięcia?
        self.assertEqual(AIMemoryFragment.objects.filter(
            user=self.user, memory_type__in=['SUCCESS', 'ACHIEVEMENT']
        ).count(), 3)

    def test_create_rejects_too_long_summary(self):
        payload = {
            "summary": "a" * 281,
        }
        response = self.client.post(self.url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_favorite_and_unfavorite_actions(self):
        """Test: Czy akcje 'favorite' i 'unfavorite' działają poprawnie?"""
        fragment_id = self.success_fragment.id
        
        # Oznacz jako ulubiony
        favorite_url = reverse('success-vault-favorite', args=[fragment_id])
        response = self.client.post(favorite_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['is_favorite'])
        self.assertIn('xp_awarded', response.data)
        self.assertEqual(response.data['xp_awarded'], 0)
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user,
                activity_type=ActivityType.SUCCESS_VAULT_FAVORITED,
                activity_data__fragment_id=fragment_id,
            ).exists()
        )
        
        # sprawdzenie bazy
        self.success_fragment.refresh_from_db()
        self.assertTrue(self.success_fragment.is_pinned)
        
        # Odznacz jako ulubiony
        unfavorite_url = reverse('success-vault-unfavorite', args=[fragment_id])
        response = self.client.post(unfavorite_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(response.data['is_favorite'])
        self.assertIn('xp_awarded', response.data)
        self.assertEqual(response.data['xp_awarded'], 0)
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user,
                activity_type=ActivityType.SUCCESS_VAULT_UNFAVORITED,
                activity_data__fragment_id=fragment_id,
            ).exists()
        )

        # sprawdzenie bazy ponownie
        self.success_fragment.refresh_from_db()
        self.assertFalse(self.success_fragment.is_pinned)

    def test_delete_success_fragment(self):
        """Test: Czy DELETE usuwa fragment?"""
        initial_count = AIMemoryFragment.objects.filter(user=self.user).count()
        
        delete_url = reverse('success-vault-detail', args=[self.success_fragment.id])
        response = self.client.delete(delete_url)
        
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(AIMemoryFragment.objects.filter(user=self.user).count(), initial_count - 1)
        self.assertTrue(
            UserActivity.objects.filter(
                user=self.user,
                activity_type=ActivityType.SUCCESS_VAULT_DELETED,
                activity_data__fragment_id=self.success_fragment.id,
            ).exists()
        )
