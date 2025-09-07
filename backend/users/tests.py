from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from .models import CustomUser

class UserAuthTests(APITestCase):

    def setUp(self):
        self.register_url = reverse('register')
        self.login_url = reverse('token_obtain_pair')
        
        # Dane do rejestracji nowego użytkownika
        self.new_user_data = {
            'email': 'test@example.com',
            'username': 'testuser',
            'password': 'testpassword123',
            'study_consent': True
        }
        
        # Użytkownik już istniejący w "bazie danych" na potrzeby testów
        self.existing_user = CustomUser.objects.create_user(
            email='existing@example.com',
            username='existinguser',
            password='testpassword123'
        )

    def test_successful_registration(self):
        """
        Sprawdza, czy można pomyślnie utworzyć nowego użytkownika.
        """
        response = self.client.post(self.register_url, self.new_user_data, format='json')
        
        # Sprawdzenie statusu odpowiedzi
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie, czy użytkownik został dodany do bazy
        self.assertEqual(CustomUser.objects.count(), 2)
        
        # Sprawdzenie danych w odpowiedzi
        self.assertEqual(response.data['email'], self.new_user_data['email'])
        self.assertEqual(response.data['username'], self.new_user_data['username'])
        self.assertNotIn('password', response.data)

    def test_registration_with_existing_email(self):
        """
        Sprawdza, czy rejestracja z istniejącym adresem email jest niemożliwa.
        """
        data = {
            'email': self.existing_user.email,
            'username': 'newuser',
            'password': 'testpassword123'
        }
        response = self.client.post(self.register_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_registration_with_existing_username(self):
        """
        Sprawdza, czy rejestracja z istniejącą nazwą użytkownika jest niemożliwa.
        """
        data = {
            'email': 'new@example.com',
            'username': self.existing_user.username,
            'password': 'testpassword123'
        }
        response = self.client.post(self.register_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_successful_login(self):
        """
        Sprawdza, czy istniejący użytkownik może się zalogować i otrzymać tokeny.
        """
        login_data = {
            'email': self.existing_user.email,
            'password': 'testpassword123'
        }
        response = self.client.post(self.login_url, login_data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_login_with_wrong_password(self):
        """
        Sprawdza, czy logowanie z nieprawidłowym hasłem się nie powiedzie.
        """
        login_data = {
            'email': self.existing_user.email,
            'password': 'wrongpassword'
        }
        response = self.client.post(self.login_url, login_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
