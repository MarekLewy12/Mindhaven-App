from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class RegistrationLoginTests(APITestCase):
    def test_register_creates_user(self):
        url = reverse('register')
        data = {
            'email': 'newuser@example.com',
            'username': 'newuser',
            'password': 'securepass123'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            get_user_model().objects.filter(email=data['email']).exists()
        )

    def test_login_returns_tokens(self):
        user_model = get_user_model()
        user_model.objects.create_user(
            email='login@example.com',
            username='loginuser',
            password='loginpass'
        )
        url = reverse('token_obtain_pair')
        data = {'email': 'login@example.com', 'password': 'loginpass'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_login_with_invalid_credentials_fails(self):
        user_model = get_user_model()
        user_model.objects.create_user(
            email='wrong@example.com',
            username='wronguser',
            password='correctpass'
        )
        url = reverse('token_obtain_pair')
        data = {'email': 'wrong@example.com', 'password': 'incorrect'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

