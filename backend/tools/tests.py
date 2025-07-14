from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from users.models import CustomUser
from .models import StressJournal, StressLevel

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
