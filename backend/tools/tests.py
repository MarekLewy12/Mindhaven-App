from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from users.models import CustomUser
from .models import StressJournal, StressLevel
from tools.models import RelaxationTechnique, RelaxationExerciseHistory, ConfidenceBuilder, InnerCriticReframer, PositivePerspective, GoodMomentsJournal

class StressJournalAPITests(APITestCase):

    def setUp(self):
        """
        Przygotowanie środowiska przed każdym testem.
        Test zawiera dwóch różnych użytkowników, aby móc testować izolację danych, czyli czy użytkownicy nie mogą widzieć wpisów innych użytkowników.
        """
        # Użytkownik A
        self.user_a = CustomUser.objects.create_user(
            email='user_a@example.com',
            username='user_a',
            password='password123'
        )

        # Użytkownik B
        self.user_b = CustomUser.objects.create_user(
            email='user_b@example.com',
            username='user_b',
            password='password456'
        )

        # Wpis w dzienniku stworzony przez Użytkownika A
        self.entry_a = StressJournal.objects.create(
            user=self.user_a,
            situation_description="Testowa sytuacja użytkownika A",
            stress_level=StressLevel.MEDIUM,
            coping_strategy="Testowa strategia",
            strategy_effectiveness=3
        )

        # Adresy URL dla API
        self.list_create_url = reverse('stressjournal-list')
        self.detail_url = reverse('stressjournal-detail', kwargs={'pk': self.entry_a.pk})

    def test_unauthenticated_user_cannot_access_journal(self):
        """Sprawdza, czy niezalogowany użytkownik nie ma dostępu do dziennika."""
        response = self.client.get(self.list_create_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_authenticated_user_can_create_entry(self):
        """Sprawdza, czy zalogowany użytkownik może utworzyć wpis."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            'situation_description': 'Nowa sytuacja',
            'stress_level': StressLevel.LOW,
            'coping_strategy': 'Nowa strategia',
            'strategy_effectiveness': 5
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(StressJournal.objects.count(), 2)
        new_entry = StressJournal.objects.get(pk=response.data['id'])
        self.assertEqual(new_entry.user, self.user_a)

    def test_user_can_only_see_their_own_entries(self):
        """Sprawdza, czy użytkownik widzi tylko swoje wpisy (IZOLACJA DANYCH)."""
        self.client.force_authenticate(user=self.user_a)
        response_a = self.client.get(self.list_create_url)
        self.assertEqual(response_a.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_a.data['results']), 1)
        self.assertEqual(response_a.data['results'][0]['situation_description'], self.entry_a.situation_description)

        self.client.force_authenticate(user=self.user_b)
        response_b = self.client.get(self.list_create_url)
        self.assertEqual(response_b.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_b.data['results']), 0)

    def test_user_cannot_access_another_users_entry_by_id(self):
        """Sprawdza, czy użytkownik nie może uzyskać dostępu do wpisu innego użytkownika przez ID (IZOLACJA DANYCH)."""
        self.client.force_authenticate(user=self.user_b)
        response = self.client.get(self.detail_url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_user_can_update_their_own_entry(self):
        """Sprawdza, czy użytkownik może zaktualizować swój wpis."""
        self.client.force_authenticate(user=self.user_a)
        update_data = {'situation_description': 'Zaktualizowany opis'}
        response = self.client.patch(self.detail_url, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.entry_a.refresh_from_db()
        self.assertEqual(self.entry_a.situation_description, 'Zaktualizowany opis')

    def test_user_cannot_update_another_users_entry(self):
        """Sprawdza, czy użytkownik nie może zaktualizować wpisu kogoś innego (IZOLACJA DANYCH)."""
        self.client.force_authenticate(user=self.user_b)
        update_data = {'situation_description': 'Próba ataku'}
        response = self.client.patch(self.detail_url, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_user_can_delete_their_own_entry(self):
        """Sprawdza, czy użytkownik może usunąć swój wpis."""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.delete(self.detail_url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(StressJournal.objects.count(), 0)

    def test_user_cannot_delete_another_users_entry(self):
        """Sprawdza, czy użytkownik nie może usunąć wpisu kogoś innego (IZOLACJA DANYCH)."""
        self.client.force_authenticate(user=self.user_b)
        response = self.client.delete(self.detail_url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(StressJournal.objects.count(), 1)

class RelaxationExerciseHistoryIsolationTest(APITestCase):
    def setUp(self):
        # dwóch użytkowników i jedno ćwiczenie
        self.user_a = CustomUser.objects.create_user(email='a@a.pl', username='usera', password='pass')
        self.user_b = CustomUser.objects.create_user(email='b@b.pl', username='userb', password='pass')
        self.technique = RelaxationTechnique.objects.create(
            name="Test", description="desc", instructions="instr", duration_minutes=5,
            category="mindfulness", difficulty_level=1
        )
        # user_a dodaje wpis
        self.entry_a = RelaxationExerciseHistory.objects.create(
            user=self.user_a,
            technique=self.technique,
            stress_before=7,
            stress_after=4,
        )
        # user_b dodaje wpis
        self.entry_b = RelaxationExerciseHistory.objects.create(
            user=self.user_b,
            technique=self.technique,
            stress_before=5,
            stress_after=2,
        )
        self.url = reverse('relaxationexercisehistory-list')

    def test_user_sees_only_their_entries(self):
        # jako user_a
        self.client.force_authenticate(self.user_a)
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 200)
        # user_a widzi TYLKO swój wpis
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['user'], self.user_a.id)
        self.assertEqual(response.data['results'][0]['id'], self.entry_a.id)

        # jako user_b
        self.client.force_authenticate(self.user_b)
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['user'], self.user_b.id)
        self.assertEqual(response.data['results'][0]['id'], self.entry_b.id)



class RelaxationExerciseHistoryNoAccessToForeignEntryTest(APITestCase):
    def setUp(self):
        self.user_a = CustomUser.objects.create_user(email='a@a.pl', username='usera', password='pass')
        self.user_b = CustomUser.objects.create_user(email='b@b.pl', username='userb', password='pass')
        self.technique = RelaxationTechnique.objects.create(
            name="Test", description="desc", instructions="instr", duration_minutes=5,
            category="mindfulness", difficulty_level=1
        )
        self.entry_a = RelaxationExerciseHistory.objects.create(  # wpis użytkownika a
            user=self.user_a,
            technique=self.technique,
            stress_before=7,
            stress_after=4,
        )
        # url zawierający id wpisu użytkownika a - user_b wykorzysta ten url do próby dostępu
        self.detail_url = reverse('relaxationexercisehistory-detail', kwargs={'pk': self.entry_a.id})

    def test_cannot_access_foreign_entry_by_id(self):
        # user_b próbuje uzyskać dostęp do wpisu user_a
        self.client.force_authenticate(self.user_b)
        # szczegóły
        response = self.client.get(self.detail_url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        # edycja
        response = self.client.patch(self.detail_url, {'notes': 'Zmiana'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        # usunięcie
        response = self.client.delete(self.detail_url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        # zaden z tych przypadków nie powinien być dozwolony


class RelaxationExerciseHistoryReadOnlyFieldsTest(APITestCase):
    def setUp(self):
        self.user = CustomUser.objects.create_user(email='test@a.pl', username='usera', password='pass')
        self.other_user = CustomUser.objects.create_user(email='x@x.pl', username='userb', password='pass')
        self.technique = RelaxationTechnique.objects.create(
            name="Test", description="desc", instructions="instr", duration_minutes=5,
            category="mindfulness", difficulty_level=1
        )
        self.url = reverse('relaxationexercisehistory-list')

    def test_cannot_set_readonly_fields_on_create(self):
        self.client.force_authenticate(self.user)
        data = {
            'technique': self.technique.id,
            'stress_before': 8,
            'stress_after': 5,
            'user': self.other_user.id,
            'completed_at': '2000-01-01T12:00:00Z',
            'ai_technique': self.technique.id,
            'ai_recommendation': "fejkowe dane",
        }
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, 201)
        obj = RelaxationExerciseHistory.objects.get(id=response.data['id'])
        self.assertEqual(obj.user, self.user)
        self.assertNotEqual(obj.completed_at.year, 2000)
        self.assertIsNone(obj.ai_technique)
        self.assertIsNone(obj.ai_recommendation)

# --- Testy Confidence Builder API ---
class ConfidenceBuilderAPITests(APITestCase):
    def setUp(self):
        """Przygotowanie środowiska dla testów API Confidence Builder."""
        self.user_a = CustomUser.objects.create_user(email='user_a@example.com', username='user_a', password='password123')
        self.user_b = CustomUser.objects.create_user(email='user_b@example.com', username='user_b', password='password456')

        self.entry_a = ConfidenceBuilder.objects.create(
            user=self.user_a,
            success_title="Ukończono ważny projekt",
            success_description="To był duży sukces.",
            strengths_identified="Determinacja, umiejętność planowania.",
            confidence_boost=8
        )

        self.list_create_url = reverse('confidencebuilder-list')
        self.detail_url_a = reverse('confidencebuilder-detail', kwargs={'pk': self.entry_a.pk})

    # --- Testy uwierzytelniania i uprawnień ---

    def test_unauthenticated_user_cannot_access(self):
        """Sprawdza, czy niezalogowani użytkownicy otrzymują błąd 401 Unauthorized."""
        response = self.client.get(self.list_create_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    # --- Testy tworzenia (CREATE) ---

    def test_authenticated_user_can_create_entry(self):
        """Sprawdza, czy zalogowany użytkownik może utworzyć nowy wpis."""
        self.client.force_authenticate(user=self.user_b)
        data = {
            "success_title": "Nowe osiągnięcie",
            "success_description": "Opis nowego osiągnięcia.",
            "strengths_identified": "Kreatywność.",
            "confidence_boost": 9
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ConfidenceBuilder.objects.count(), 2)
        new_entry = ConfidenceBuilder.objects.get(id=response.data['id'])
        self.assertEqual(new_entry.user, self.user_b)

    def test_user_field_is_set_automatically_on_create(self):
        """Sprawdza, czy pole 'user' jest automatycznie ustawiane na zalogowanego użytkownika."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "success_title": "Próba nadpisania użytkownika",
            "success_description": "Opis.",
            "strengths_identified": "Cierpliwość.",
            "confidence_boost": 7,
            "user": self.user_b.id 
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        new_entry = ConfidenceBuilder.objects.get(id=response.data['id'])
        self.assertEqual(new_entry.user, self.user_a)

    def test_readonly_fields_are_ignored_on_create(self):
        """Sprawdza, czy pola tylko do odczytu są ignorowane podczas tworzenia."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "success_title": "Test pól read-only",
            "success_description": "Opis.",
            "strengths_identified": "Skupienie.",
            "confidence_boost": 6,
            "created_at": "2000-01-01T00:00:00Z",
            "updated_at": "2000-01-01T00:00:00Z",
            "ai_response": "To nie powinno zostać zapisane."
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        new_entry = ConfidenceBuilder.objects.get(id=response.data['id'])
        self.assertNotEqual(new_entry.created_at.year, 2000)
        self.assertIsNone(new_entry.ai_response)

    # --- Testy odczytu (LIST/DETAIL) ---

    def test_user_can_only_see_their_own_entries(self):
        """Sprawdza, czy użytkownik widzi tylko swoje wpisy (izolacja danych)."""
        # Użytkownik A powinien widzieć jeden wpis
        self.client.force_authenticate(user=self.user_a)
        response_a = self.client.get(self.list_create_url)
        self.assertEqual(response_a.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_a.data['results']), 1)
        self.assertEqual(response_a.data['results'][0]['id'], self.entry_a.id)

        # Użytkownik B nie powinien widzieć żadnych wpisów
        self.client.force_authenticate(user=self.user_b)
        response_b = self.client.get(self.list_create_url)
        self.assertEqual(response_b.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_b.data['results']), 0)

    def test_user_cannot_access_another_users_entry_by_id(self):
        """Sprawdza, czy użytkownik dostaje błąd 404 przy próbie dostępu do wpisu innego użytkownika po ID."""
        self.client.force_authenticate(user=self.user_b)
        response = self.client.get(self.detail_url_a)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    # --- Testy aktualizacji (UPDATE) ---

    def test_user_can_update_their_own_entry(self):
        """Sprawdza, czy użytkownik może zaktualizować swój własny wpis."""
        self.client.force_authenticate(user=self.user_a)
        update_data = {"success_title": "Zaktualizowany tytuł sukcesu"}
        response = self.client.patch(self.detail_url_a, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.entry_a.refresh_from_db()
        self.assertEqual(self.entry_a.success_title, "Zaktualizowany tytuł sukcesu")

    def test_user_cannot_update_another_users_entry(self):
        """Sprawdza, czy użytkownik nie może zaktualizować wpisu innego użytkownika (otrzymuje 404)."""
        self.client.force_authenticate(user=self.user_b)
        update_data = {"success_title": "Próba włamania"}
        response = self.client.patch(self.detail_url_a, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_readonly_fields_are_ignored_on_update(self):
        """Sprawdza, czy pola tylko do odczytu nie mogą być zmienione podczas aktualizacji."""
        self.client.force_authenticate(user=self.user_a)
        original_created_at = self.entry_a.created_at
        update_data = {
            "success_title": "Nowy tytuł",
            "user": self.user_b.id,
            "created_at": "2000-01-01T00:00:00Z",
            "ai_response": "Próba nadpisania AI"
        }
        response = self.client.patch(self.detail_url_a, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.entry_a.refresh_from_db()
        self.assertEqual(self.entry_a.user, self.user_a)
        self.assertEqual(self.entry_a.created_at, original_created_at)
        self.assertIsNone(self.entry_a.ai_response)

    # --- Testy usuwania (DELETE) ---

    def test_user_can_delete_their_own_entry(self):
        """Sprawdza, czy użytkownik może usunąć swój własny wpis."""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.delete(self.detail_url_a)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(ConfidenceBuilder.objects.count(), 0)

    def test_user_cannot_delete_another_users_entry(self):
        """Sprawdza, czy użytkownik nie może usunąć wpisu innego użytkownika (otrzymuje 404)."""
        self.client.force_authenticate(user=self.user_b)
        response = self.client.delete(self.detail_url_a)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(ConfidenceBuilder.objects.count(), 1)

    # --- Testy walidacji ---

    def test_create_entry_with_missing_required_fields(self):
        """Sprawdza, czy tworzenie wpisu bez wymaganych pól zwraca błąd 400 Bad Request."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "success_title": "Brakuje pól"
            # brakuje kilka pól
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('success_description', response.data)
        self.assertIn('strengths_identified', response.data)
        self.assertIn('confidence_boost', response.data)

    def test_create_entry_with_invalid_data(self):
        """Sprawdza, czy tworzenie wpisu z nieprawidłowymi danymi (naruszającymi ograniczenia) kończy się niepowodzeniem."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "success_title": "a" * 201, # przekracza max_length=200
            "success_description": "Valid description.",
            "strengths_identified": "Valid strengths.",
            "confidence_boost": 5
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('success_title', response.data)


# --- Inner Critic Reframer ---
class InnerCriticReframerAPITests(APITestCase):
    def setUp(self):
        self.user_a = CustomUser.objects.create_user(email='user_a@example.com', username='user_a', password='password123')
        self.user_b = CustomUser.objects.create_user(email='user_b@example.com', username='user_b', password='password456')

        self.entry_a = InnerCriticReframer.objects.create(
            user=self.user_a,
            critic_statement="Jestem beznadziejny w pracy",
            context="Po trudnym dniu w biurze",
            user_reframed_narrative="Miałem trudny dzień, ale to normalne i można się z tego uczyć"
        )

        self.list_create_url = reverse('innercriticreframer-list')
        self.detail_url_a = reverse('innercriticreframer-detail', kwargs={'pk': self.entry_a.pk})

    # --- Testy uwierzytelniania i uprawnień ---

    def test_unauthenticated_user_cannot_access(self):
        """Sprawdza, czy niezalogowani użytkownicy otrzymują błąd 401 Unauthorized."""
        response = self.client.get(self.list_create_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    # --- Testy tworzenia (CREATE) ---

    def test_authenticated_user_can_create_entry(self):
        """Sprawdza, czy zalogowany użytkownik może utworzyć nowy wpis."""
        self.client.force_authenticate(user=self.user_b)
        data = {
            "critic_statement": "Nigdy nie będę dobry w tym co robię",
            "context": "Podczas nauki nowego języka programowania",
            "user_reframed_narrative": "Nauka wymaga czasu i każdy błąd to okazja do rozwoju"
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(InnerCriticReframer.objects.count(), 2)
        new_entry = InnerCriticReframer.objects.get(id=response.data['id'])
        self.assertEqual(new_entry.user, self.user_b)

    def test_user_field_is_set_automatically_on_create(self):
        """Sprawdza, czy pole 'user' jest automatycznie ustawiane na zalogowanego użytkownika."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "critic_statement": "Zawsze się mylę",
            "context": "Test automatycznego ustawiania użytkownika",
            "user": self.user_b.id  # próba nadpisania użytkownika
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        new_entry = InnerCriticReframer.objects.get(id=response.data['id'])
        self.assertEqual(new_entry.user, self.user_a)

    def test_readonly_fields_are_ignored_on_create(self):
        """Sprawdza, czy pola tylko do odczytu są ignorowane podczas tworzenia."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "critic_statement": "Test pól read-only",
            "context": "Testowy kontekst",
            "created_at": "2000-01-01T00:00:00Z",
            "updated_at": "2000-01-01T00:00:00Z",
            "ai_response": "To nie powinno zostać zapisane",
            "ai_reframed_narrative": "To też nie powinno zostać zapisane"
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        new_entry = InnerCriticReframer.objects.get(id=response.data['id'])
        self.assertNotEqual(new_entry.created_at.year, 2000)
        self.assertIsNone(new_entry.ai_response)
        self.assertIsNone(new_entry.ai_reframed_narrative)

    # --- Testy odczytu (LIST/DETAIL) ---

    def test_user_can_only_see_their_own_entries(self):
        """Sprawdza, czy użytkownik widzi tylko swoje wpisy (izolacja danych)."""
        # Użytkownik A powinien widzieć jeden wpis
        self.client.force_authenticate(user=self.user_a)
        response_a = self.client.get(self.list_create_url)
        self.assertEqual(response_a.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_a.data['results']), 1)
        self.assertEqual(response_a.data['results'][0]['id'], self.entry_a.id)

        # Użytkownik B nie powinien widzieć żadnych wpisów
        self.client.force_authenticate(user=self.user_b)
        response_b = self.client.get(self.list_create_url)
        self.assertEqual(response_b.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_b.data['results']), 0)

    def test_user_cannot_access_another_users_entry_by_id(self):
        """Sprawdza, czy użytkownik dostaje błąd 404 przy próbie dostępu do wpisu innego użytkownika po ID."""
        self.client.force_authenticate(user=self.user_b)
        response = self.client.get(self.detail_url_a)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    # --- Testy aktualizacji (UPDATE) ---

    def test_user_can_update_their_own_entry(self):
        """Sprawdza, czy użytkownik może zaktualizować swój własny wpis."""
        self.client.force_authenticate(user=self.user_a)
        update_data = {"critic_statement": "Zaktualizowana myśl krytyczna"}
        response = self.client.patch(self.detail_url_a, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.entry_a.refresh_from_db()
        self.assertEqual(self.entry_a.critic_statement, "Zaktualizowana myśl krytyczna")

    def test_user_cannot_update_another_users_entry(self):
        """Sprawdza, czy użytkownik nie może zaktualizować wpisu innego użytkownika (otrzymuje 404)."""
        self.client.force_authenticate(user=self.user_b)
        update_data = {"critic_statement": "Próba włamania"}
        response = self.client.patch(self.detail_url_a, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_readonly_fields_are_ignored_on_update(self):
        """Sprawdza, czy pola tylko do odczytu nie mogą być zmienione podczas aktualizacji."""
        self.client.force_authenticate(user=self.user_a)
        original_created_at = self.entry_a.created_at
        update_data = {
            "critic_statement": "Nowa myśl krytyczna",
            "user": self.user_b.id,
            "created_at": "2000-01-01T00:00:00Z",
            "ai_response": "Próba nadpisania AI",
            "ai_reframed_narrative": "Próba nadpisania AI reframed"
        }
        response = self.client.patch(self.detail_url_a, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.entry_a.refresh_from_db()
        self.assertEqual(self.entry_a.user, self.user_a)
        self.assertEqual(self.entry_a.created_at, original_created_at)
        self.assertIsNone(self.entry_a.ai_response)
        self.assertIsNone(self.entry_a.ai_reframed_narrative)

    # --- Testy usuwania (DELETE) ---

    def test_user_can_delete_their_own_entry(self):
        """Sprawdza, czy użytkownik może usunąć swój własny wpis."""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.delete(self.detail_url_a)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(InnerCriticReframer.objects.count(), 0)

    def test_user_cannot_delete_another_users_entry(self):
        """Sprawdza, czy użytkownik nie może usunąć wpisu innego użytkownika (otrzymuje 404)."""
        self.client.force_authenticate(user=self.user_b)
        response = self.client.delete(self.detail_url_a)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(InnerCriticReframer.objects.count(), 1)

    # --- Testy walidacji ---

    def test_create_entry_with_missing_required_fields(self):
        """Sprawdza, czy tworzenie wpisu bez wymaganych pól zwraca błąd 400 Bad Request."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "context": "Brakuje głównego pola"
            # brakuje critic_statement - pole wymagane
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('critic_statement', response.data)

    def test_create_entry_with_empty_critic_statement(self):
        """Sprawdza, czy tworzenie wpisu z pustą myślą krytyczną kończy się niepowodzeniem."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "critic_statement": "",  # puste pole wymagane
            "context": "Testowy kontekst"
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('critic_statement', response.data)

    def test_create_entry_with_only_required_field(self):
        """Sprawdza, czy można utworzyć wpis tylko z wymaganym polem critic_statement."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "critic_statement": "Minimalna myśl krytyczna"
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        new_entry = InnerCriticReframer.objects.get(id=response.data['id'])
        self.assertEqual(new_entry.critic_statement, "Minimalna myśl krytyczna")
        self.assertIsNone(new_entry.context)
        self.assertIsNone(new_entry.user_reframed_narrative)


# --- Positive Perspective  ---
class PositivePerspectiveAPITests(APITestCase):
    def setUp(self):
        """Przygotowanie środowiska dla testów API Positive Perspective."""
        self.user_a = CustomUser.objects.create_user(email='user_a@example.com', username='user_a', password='password123')
        self.user_b = CustomUser.objects.create_user(email='user_b@example.com', username='user_b', password='password456')

        self.entry_a = PositivePerspective.objects.create(
            user=self.user_a,
            challenge_description="Trudności w pracy zdalnej",
            initial_thoughts="Wszystko idzie źle i nie nadążam",
            reframed_perspective="To jest okazja do nauki nowych umiejętności i lepszej organizacji",
            positive_aspects="Więcej czasu z rodziną, brak dojazdów do pracy",
            gratitude_notes="Jestem wdzięczny za możliwość pracy z domu",
            future_possibilities="Mogę rozwinąć lepsze nawyki pracy i work-life balance",
            optimism_level=7
        )

        self.list_create_url = reverse('positiveperspective-list')
        self.detail_url_a = reverse('positiveperspective-detail', kwargs={'pk': self.entry_a.pk})

    # --- Testy uwierzytelniania i uprawnień ---

    def test_unauthenticated_user_cannot_access(self):
        """Sprawdza, czy niezalogowani użytkownicy otrzymują błąd 401 Unauthorized."""
        response = self.client.get(self.list_create_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    # --- Testy tworzenia (CREATE) ---

    def test_authenticated_user_can_create_entry(self):
        """Sprawdza, czy zalogowany użytkownik może utworzyć nowy wpis."""
        self.client.force_authenticate(user=self.user_b)
        data = {
            "challenge_description": "Stres przed egzaminem",
            "initial_thoughts": "Nie zdam tego egzaminu",
            "reframed_perspective": "To jest szansa na pokazanie swojej wiedzy i nauki",
            "positive_aspects": "Dobre przygotowanie, wsparcie przyjaciół",
            "optimism_level": 6
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PositivePerspective.objects.count(), 2)
        new_entry = PositivePerspective.objects.get(id=response.data['id'])
        self.assertEqual(new_entry.user, self.user_b)

    def test_user_field_is_set_automatically_on_create(self):
        """Sprawdza, czy pole 'user' jest automatycznie ustawiane na zalogowanego użytkownika."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "challenge_description": "Test automatycznego ustawiania użytkownika",
            "reframed_perspective": "Wszystko pójdzie dobrze",
            "optimism_level": 8,
            "user": self.user_b.id  # próba nadpisania użytkownika
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        new_entry = PositivePerspective.objects.get(id=response.data['id'])
        self.assertEqual(new_entry.user, self.user_a)

    def test_readonly_fields_are_ignored_on_create(self):
        """Sprawdza, czy pola tylko do odczytu są ignorowane podczas tworzenia."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "challenge_description": "Test pól read-only",
            "reframed_perspective": "Pozytywne myślenie",
            "optimism_level": 5,
            "created_at": "2000-01-01T00:00:00Z",
            "updated_at": "2000-01-01T00:00:00Z",
            "ai_response": "To nie powinno zostać zapisane"
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        new_entry = PositivePerspective.objects.get(id=response.data['id'])
        self.assertNotEqual(new_entry.created_at.year, 2000)
        self.assertIsNone(new_entry.ai_response)

    # --- Testy odczytu (LIST/DETAIL) ---

    def test_user_can_only_see_their_own_entries(self):
        """Sprawdza, czy użytkownik widzi tylko swoje wpisy (izolacja danych)."""
        # Użytkownik A powinien widzieć jeden wpis
        self.client.force_authenticate(user=self.user_a)
        response_a = self.client.get(self.list_create_url)
        self.assertEqual(response_a.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_a.data['results']), 1)
        self.assertEqual(response_a.data['results'][0]['id'], self.entry_a.id)

        # Użytkownik B nie powinien widzieć żadnych wpisów
        self.client.force_authenticate(user=self.user_b)
        response_b = self.client.get(self.list_create_url)
        self.assertEqual(response_b.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_b.data['results']), 0)

    def test_user_cannot_access_another_users_entry_by_id(self):
        """Sprawdza, czy użytkownik dostaje błąd 404 przy próbie dostępu do wpisu innego użytkownika po ID."""
        self.client.force_authenticate(user=self.user_b)
        response = self.client.get(self.detail_url_a)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    # --- Testy aktualizacji (UPDATE) ---

    def test_user_can_update_their_own_entry(self):
        """Sprawdza, czy użytkownik może zaktualizować swój własny wpis."""
        self.client.force_authenticate(user=self.user_a)
        update_data = {"reframed_perspective": "Zaktualizowana pozytywna perspektywa"}
        response = self.client.patch(self.detail_url_a, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.entry_a.refresh_from_db()
        self.assertEqual(self.entry_a.reframed_perspective, "Zaktualizowana pozytywna perspektywa")

    def test_user_cannot_update_another_users_entry(self):
        """Sprawdza, czy użytkownik nie może zaktualizować wpisu innego użytkownika (otrzymuje 404)."""
        self.client.force_authenticate(user=self.user_b)
        update_data = {"reframed_perspective": "Próba włamania"}
        response = self.client.patch(self.detail_url_a, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_readonly_fields_are_ignored_on_update(self):
        """Sprawdza, czy pola tylko do odczytu nie mogą być zmienione podczas aktualizacji."""
        self.client.force_authenticate(user=self.user_a)
        original_created_at = self.entry_a.created_at
        update_data = {
            "reframed_perspective": "Nowa perspektywa",
            "user": self.user_b.id,
            "created_at": "2000-01-01T00:00:00Z",
            "ai_response": "Próba nadpisania AI"
        }
        response = self.client.patch(self.detail_url_a, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.entry_a.refresh_from_db()
        self.assertEqual(self.entry_a.user, self.user_a)
        self.assertEqual(self.entry_a.created_at, original_created_at)
        self.assertIsNone(self.entry_a.ai_response)

    # --- Testy usuwania (DELETE) ---

    def test_user_can_delete_their_own_entry(self):
        """Sprawdza, czy użytkownik może usunąć swój własny wpis."""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.delete(self.detail_url_a)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(PositivePerspective.objects.count(), 0)

    def test_user_cannot_delete_another_users_entry(self):
        """Sprawdza, czy użytkownik nie może usunąć wpisu innego użytkownika (otrzymuje 404)."""
        self.client.force_authenticate(user=self.user_b)
        response = self.client.delete(self.detail_url_a)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(PositivePerspective.objects.count(), 1)

    # --- Testy walidacji ---

    def test_create_entry_with_missing_required_fields(self):
        """Sprawdza, czy tworzenie wpisu bez wymaganych pól zwraca błąd 400 Bad Request."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "challenge_description": "Opis wyzwania"
            # brakuje reframed_perspective i optimism_level - pola wymagane
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('reframed_perspective', response.data)
        self.assertIn('optimism_level', response.data)

    def test_create_entry_with_empty_required_fields(self):
        """Sprawdza, czy tworzenie wpisu z pustymi wymaganymi polami kończy się niepowodzeniem."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "challenge_description": "",  # puste pole wymagane
            "reframed_perspective": "",   # puste pole wymagane
            "optimism_level": None        # brak wartości
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('challenge_description', response.data)
        self.assertIn('reframed_perspective', response.data)
        self.assertIn('optimism_level', response.data)

    def test_create_entry_with_only_required_fields(self):
        """Sprawdza, czy można utworzyć wpis tylko z wymaganymi polami."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "challenge_description": "Minimalne wyzwanie",
            "reframed_perspective": "Minimalna pozytywna perspektywa",
            "optimism_level": 5
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        new_entry = PositivePerspective.objects.get(id=response.data['id'])
        self.assertEqual(new_entry.challenge_description, "Minimalne wyzwanie")
        self.assertEqual(new_entry.reframed_perspective, "Minimalna pozytywna perspektywa")
        self.assertEqual(new_entry.optimism_level, 5)
        self.assertIsNone(new_entry.initial_thoughts)
        self.assertIsNone(new_entry.positive_aspects)
        self.assertIsNone(new_entry.gratitude_notes)
        self.assertIsNone(new_entry.future_possibilities)

    def test_create_entry_with_invalid_optimism_level(self):
        """Sprawdza, czy tworzenie wpisu z nieprawidłowym poziomem optymizmu kończy się niepowodzeniem."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            "challenge_description": "Test walidacji",
            "reframed_perspective": "Pozytywna perspektywa",
            "optimism_level": -1  # nieprawidłowa wartość (powinna być dodatnia)
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('optimism_level', response.data)


from unittest.mock import patch

class AITaskInvocationTests(APITestCase):
    """Test sprawdzający, czy zadania Celery dla AI są wywoływane poprawnie."""

    def setUp(self):
        self.user = CustomUser.objects.create_user(
            email='test@example.com',
            username='testuser',
            password='password123'
        )
        self.confidence_builder_url = reverse('confidencebuilder-list')
        self.positive_perspective_url = reverse('positiveperspective-list')

    @patch('tools.views.generate_ai_response_task.delay')
    def test_confidence_builder_with_ai_enabled_calls_celery_task(self, mock_task):
        """Sprawdza, czy tworzenie ConfidenceBuilder z ai_enabled=True wywołuje zadanie Celery."""
        self.client.force_authenticate(user=self.user)
        
        data = {
            'success_title': 'Mój sukces',
            'success_description': 'Opis sukcesu',
            'strengths_identified': 'Moje mocne strony',
            'confidence_boost': 8,
            'ai_enabled': True
        }
        
        response = self.client.post(self.confidence_builder_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdź czy zadanie Celery zostało wywołane
        mock_task.assert_called_once()
        args = mock_task.call_args[0]
        self.assertEqual(args[0], 'ConfidenceBuilder')
        self.assertIsInstance(args[1], int)  # ID nowo utworzonego obiektu

    @patch('tools.views.generate_ai_response_task.delay')
    def test_confidence_builder_with_ai_disabled_does_not_call_celery_task(self, mock_task):
        """Sprawdza, czy tworzenie ConfidenceBuilder z ai_enabled=False nie wywołuje zadania Celery."""
        self.client.force_authenticate(user=self.user)
        
        data = {
            'success_title': 'Mój sukces',
            'success_description': 'Opis sukcesu',
            'strengths_identified': 'Moje mocne strony',
            'confidence_boost': 8,
            'ai_enabled': False
        }
        
        response = self.client.post(self.confidence_builder_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdź czy zadanie Celery NIE zostało wywołane
        mock_task.assert_not_called()

    @patch('tools.views.generate_ai_response_task.delay')
    def test_positive_perspective_with_ai_enabled_calls_celery_task(self, mock_task):
        """Sprawdza, czy tworzenie PositivePerspective z ai_enabled=True wywołuje zadanie Celery."""
        self.client.force_authenticate(user=self.user)
        
        data = {
            'challenge_description': 'Trudna sytuacja',
            'reframed_perspective': 'Pozytywna perspektywa',
            'optimism_level': 7,
            'ai_enabled': True
        }
        
        response = self.client.post(self.positive_perspective_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdź czy zadanie Celery zostało wywołane
        mock_task.assert_called_once()
        args = mock_task.call_args[0]
        self.assertEqual(args[0], 'PositivePerspective')
        self.assertIsInstance(args[1], int)  # ID nowo utworzonego obiektu

    @patch('tools.views.generate_ai_response_task.delay')
    def test_positive_perspective_with_ai_disabled_does_not_call_celery_task(self, mock_task):
        """Sprawdza, czy tworzenie PositivePerspective z ai_enabled=False nie wywołuje zadania Celery."""
        self.client.force_authenticate(user=self.user)
        
        data = {
            'challenge_description': 'Trudna sytuacja',
            'reframed_perspective': 'Pozytywna perspektywa',
            'optimism_level': 7,
            'ai_enabled': False
        }
        
        response = self.client.post(self.positive_perspective_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdź czy zadanie Celery NIE zostało wywołane
        mock_task.assert_not_called()


class GoodMomentsJournalAPITests(APITestCase):
    """
    Testy dla API Good Moments Journal - Dziennik Dobrych Chwil
    """

    def setUp(self):
        """
        Przygotowanie środowiska przed każdym testem.
        """
        # Użytkownik A
        self.user_a = CustomUser.objects.create_user(
            email='user_a@example.com',
            username='user_a',
            password='password123'
        )

        # Użytkownik B
        self.user_b = CustomUser.objects.create_user(
            email='user_b@example.com',
            username='user_b',
            password='password456'
        )

        # Wpis w dzienniku stworzony przez Użytkownika A
        self.entry_a = GoodMomentsJournal.objects.create(
            user=self.user_a,
            title="Piękny zachód słońca",
            content="Dzisiaj widziałem niesamowity zachód słońca. Kolory nieba były tak wspaniałe, że poczułem wdzięczność za to, że mogę być świadkiem takiej piękna.",
            category="natura",
            tags=["wdzięczność", "piękno", "natura"],
            is_favorite=True
        )

        # Wpis w dzienniku stworzony przez Użytkownika B
        self.entry_b = GoodMomentsJournal.objects.create(
            user=self.user_b,
            title="Miły rozmowa z przyjacielem",
            content="Spotkałem się z przyjacielem na kawie. Rozmawialiśmy o naszych planach i marzeniach.",
            category="relacje",
            tags=["przyjaźń", "rozmowa"],
            is_favorite=False
        )

        # Adresy URL dla API
        self.list_create_url = reverse('goodmomentsjournal-list')
        self.detail_url_a = reverse('goodmomentsjournal-detail', kwargs={'pk': self.entry_a.pk})
        self.detail_url_b = reverse('goodmomentsjournal-detail', kwargs={'pk': self.entry_b.pk})

    def test_unauthenticated_user_cannot_access_journal(self):
        """Sprawdza, czy niezalogowany użytkownik nie ma dostępu do dziennika."""
        response = self.client.get(self.list_create_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_authenticated_user_can_create_entry(self):
        """Sprawdza, czy zalogowany użytkownik może utworzyć wpis."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            'title': 'Nowy wspaniały moment',
            'content': 'Dzisiaj otrzymałem miłą wiadomość od rodziny.',
            'category': 'rodzina',
            'tags': ['rodzina', 'radość', 'miłość'],
            'is_favorite': True
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(GoodMomentsJournal.objects.count(), 3)
        new_entry = GoodMomentsJournal.objects.get(pk=response.data['id'])
        self.assertEqual(new_entry.user, self.user_a)
        self.assertEqual(new_entry.title, 'Nowy wspaniały moment')
        self.assertEqual(new_entry.category, 'rodzina')
        self.assertEqual(new_entry.tags, ['rodzina', 'radość', 'miłość'])
        self.assertTrue(new_entry.is_favorite)

    def test_user_can_only_see_their_own_entries(self):
        """Sprawdza, czy użytkownik widzi tylko swoje wpisy (IZOLACJA DANYCH)."""
        # User A powinien widzieć tylko swój wpis
        self.client.force_authenticate(user=self.user_a)
        response_a = self.client.get(self.list_create_url)
        self.assertEqual(response_a.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_a.data['results']), 1)
        self.assertEqual(response_a.data['results'][0]['title'], self.entry_a.title)
        self.assertEqual(response_a.data['results'][0]['user'], self.user_a.id)

        # User B powinien widzieć tylko swój wpis
        self.client.force_authenticate(user=self.user_b)
        response_b = self.client.get(self.list_create_url)
        self.assertEqual(response_b.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_b.data['results']), 1)
        self.assertEqual(response_b.data['results'][0]['title'], self.entry_b.title)
        self.assertEqual(response_b.data['results'][0]['user'], self.user_b.id)

    def test_user_cannot_access_another_users_entry_by_id(self):
        """Sprawdza, czy użytkownik nie może uzyskać dostępu do wpisu innego użytkownika przez ID (IZOLACJA DANYCH)."""
        self.client.force_authenticate(user=self.user_b)
        response = self.client.get(self.detail_url_a)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_user_can_update_their_own_entry(self):
        """Sprawdza, czy użytkownik może zaktualizować swój wpis."""
        self.client.force_authenticate(user=self.user_a)
        update_data = {
            'title': 'Zaktualizowany tytuł',
            'content': 'Zaktualizowana treść wpisu',
            'category': 'refleksje',
            'is_favorite': False
        }
        response = self.client.patch(self.detail_url_a, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.entry_a.refresh_from_db()
        self.assertEqual(self.entry_a.title, 'Zaktualizowany tytuł')
        self.assertEqual(self.entry_a.content, 'Zaktualizowana treść wpisu')
        self.assertEqual(self.entry_a.category, 'refleksje')
        self.assertFalse(self.entry_a.is_favorite)

    def test_user_cannot_update_another_users_entry(self):
        """Sprawdza, czy użytkownik nie może zaktualizować wpisu kogoś innego (IZOLACJA DANYCH)."""
        self.client.force_authenticate(user=self.user_b)
        update_data = {'title': 'Próba ataku'}
        response = self.client.patch(self.detail_url_a, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        # Sprawdź, że wpis nie został zmieniony
        self.entry_a.refresh_from_db()
        self.assertEqual(self.entry_a.title, "Piękny zachód słońca")

    def test_user_can_delete_their_own_entry(self):
        """Sprawdza, czy użytkownik może usunąć swój wpis."""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.delete(self.detail_url_a)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(GoodMomentsJournal.objects.count(), 1)
        self.assertFalse(GoodMomentsJournal.objects.filter(pk=self.entry_a.pk).exists())

    def test_user_cannot_delete_another_users_entry(self):
        """Sprawdza, czy użytkownik nie może usunąć wpisu kogoś innego (IZOLACJA DANYCH)."""
        self.client.force_authenticate(user=self.user_b)
        response = self.client.delete(self.detail_url_a)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(GoodMomentsJournal.objects.count(), 2)
        self.assertTrue(GoodMomentsJournal.objects.filter(pk=self.entry_a.pk).exists())

    def test_entry_creation_validates_required_fields(self):
        """Sprawdza walidację wymaganych pól podczas tworzenia wpisu."""
        self.client.force_authenticate(user=self.user_a)
        
        # Test bez tytułu
        data = {'content': 'Test content'}
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('title', response.data)

        # Test bez contentu
        data = {'title': 'Test title'}
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('content', response.data)

    def test_entry_creation_with_optional_fields(self):
        """Sprawdza, czy można utworzyć wpis z opcjonalnymi polami."""
        self.client.force_authenticate(user=self.user_a)
        data = {
            'title': 'Test z wszystkimi polami',
            'content': 'Treść wpisu',
            'category': 'testowa',
            'tags': ['tag1', 'tag2', 'tag3'],
            'image_url': 'https://example.com/image.jpg',
            'inspiration_source': 'Książka XYZ',
            'is_favorite': True
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        entry = GoodMomentsJournal.objects.get(pk=response.data['id'])
        self.assertEqual(entry.category, 'testowa')
        self.assertEqual(entry.tags, ['tag1', 'tag2', 'tag3'])
        self.assertEqual(entry.image_url, 'https://example.com/image.jpg')
        self.assertEqual(entry.inspiration_source, 'Książka XYZ')
        self.assertTrue(entry.is_favorite)

    def test_entries_are_ordered_by_created_at_desc(self):
        """Sprawdza, czy wpisy są sortowane od najnowszych."""
        self.client.force_authenticate(user=self.user_a)
        
        # Utwórz kolejny wpis
        data = {
            'title': 'Najnowszy wpis',
            'content': 'Najnowsza treść'
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Pobierz listę wpisów
        response = self.client.get(self.list_create_url)
        results = response.data['results']
        
        # Sprawdź kolejność (najnowszy powinien być pierwszy)
        self.assertEqual(results[0]['title'], 'Najnowszy wpis')
        self.assertEqual(results[1]['title'], 'Piękny zachód słońca')

    @patch('tools.views.generate_ai_response_task.delay')
    def test_entry_with_ai_enabled_calls_celery_task(self, mock_task):
        """Sprawdza, czy tworzenie wpisu z ai_enabled=True wywołuje zadanie Celery."""
        self.client.force_authenticate(user=self.user_a)
        
        data = {
            'title': 'Test z AI',
            'content': 'Testowa treść dla AI',
            'ai_enabled': True
        }
        
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdź czy zadanie Celery zostało wywołane
        mock_task.assert_called_once()
        args = mock_task.call_args[0]
        self.assertEqual(args[0], 'GoodMomentsJournal')
        self.assertIsInstance(args[1], int)  # ID nowo utworzonego obiektu

    @patch('tools.views.generate_ai_response_task.delay')
    def test_entry_with_ai_disabled_does_not_call_celery_task(self, mock_task):
        """Sprawdza, czy tworzenie wpisu z ai_enabled=False nie wywołuje zadania Celery."""
        self.client.force_authenticate(user=self.user_a)
        
        data = {
            'title': 'Test bez AI',
            'content': 'Testowa treść bez AI',
            'ai_enabled': False
        }
        
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdź czy zadanie Celery NIE zostało wywołane
        mock_task.assert_not_called()

    def test_user_cannot_set_readonly_fields(self):
        """Sprawdza, czy użytkownik nie może ustawić pól tylko do odczytu."""
        self.client.force_authenticate(user=self.user_a)
        
        # Próba ustawienia pól read_only podczas tworzenia
        data = {
            'title': 'Test readonly fields',
            'content': 'Test content',
            'user': self.user_b.id,  # read_only
            'ai_response': 'Fake AI response',  # read_only
            'created_at': '2023-01-01T00:00:00Z',  # read_only
            'updated_at': '2023-01-01T00:00:00Z'   # read_only
        }
        
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        entry = GoodMomentsJournal.objects.get(pk=response.data['id'])
        # Sprawdź, że user został automatycznie przypisany do zalogowanego użytkownika
        self.assertEqual(entry.user, self.user_a)  # nie user_b!
        # Sprawdź, że ai_response nie zostało ustawione
        self.assertIsNone(entry.ai_response)

    def test_ai_feedback_choices(self):
        """Sprawdza, czy można ustawić różne wartości ai_feedback."""
        self.client.force_authenticate(user=self.user_a)
        
        from tools.models import AIFeedback
        
        # Test z HELPFUL
        update_data = {'ai_feedback': AIFeedback.HELPFUL}
        response = self.client.patch(self.detail_url_a, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.entry_a.refresh_from_db()
        self.assertEqual(self.entry_a.ai_feedback, AIFeedback.HELPFUL)
        
        # Test z NOT_HELPFUL
        update_data = {'ai_feedback': AIFeedback.NOT_HELPFUL}
        response = self.client.patch(self.detail_url_a, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.entry_a.refresh_from_db()
        self.assertEqual(self.entry_a.ai_feedback, AIFeedback.NOT_HELPFUL)

    def test_tags_field_accepts_json_array(self):
        """Sprawdza, czy pole tags akceptuje tablicę JSON."""
        self.client.force_authenticate(user=self.user_a)
        
        data = {
            'title': 'Test z tagami',
            'content': 'Treść z tagami',
            'tags': ['tag1', 'tag2', 'tag3']
        }
        
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        entry = GoodMomentsJournal.objects.get(pk=response.data['id'])
        self.assertEqual(entry.tags, ['tag1', 'tag2', 'tag3'])

    def test_image_url_validation(self):
        """Sprawdza walidację pola image_url."""
        self.client.force_authenticate(user=self.user_a)
        
        # Poprawny URL
        data = {
            'title': 'Test z obrazkiem',
            'content': 'Treść z obrazkiem',
            'image_url': 'https://example.com/image.jpg'
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Niepoprawny URL
        data = {
            'title': 'Test z niepoprawnym URL',
            'content': 'Treść z niepoprawnym URL',
            'image_url': 'not-a-valid-url'
        }
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('image_url', response.data)

    def test_entry_str_representation(self):
        """Sprawdza poprawność reprezentacji string modelu."""
        expected_str = f'{self.entry_a.user.email} | {self.entry_a.title[:50]}... | {self.entry_a.created_at}'
        self.assertEqual(str(self.entry_a), expected_str)

    @patch('tools.views.process_activity')
    def test_entry_creation_calls_gamification_activity(self, mock_process_activity):
        """Sprawdza, czy tworzenie wpisu wywołuje system grywalizacji."""
        # process_activity powinno zwracać liczbę XP (int), ustawiamy mock na wartość liczbową
        mock_process_activity.return_value = 10
        self.client.force_authenticate(user=self.user_a)
        
        data = {
            'title': 'Test grywalizacji',
            'content': 'Treść dla grywalizacji'
        }
        
        response = self.client.post(self.list_create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdź czy funkcja grywalizacji została wywołana
        mock_process_activity.assert_called_once()
        call_args = mock_process_activity.call_args
        self.assertEqual(call_args[1]['user'], self.user_a)
        self.assertEqual(call_args[1]['action_type'], 'ADD_GOOD_MOMENTS_JOURNAL')
        self.assertIn('instance', call_args[1])
