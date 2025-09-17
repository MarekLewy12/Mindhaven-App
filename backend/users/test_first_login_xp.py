from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from django.contrib.auth import get_user_model
from gamification.models import UserExperience, ExperienceLevel
from analytics.models import ActivityType, UserActivity
from onboarding.models import GamificationUserAssignment, Path, VariantType, GamificationVariant

User = get_user_model()

class FirstLoginXPTestCase(TestCase):
    """
    Test sprawdzający czy pierwsze logowanie przyznaje prawidłowo punkty XP
    """
    
    def setUp(self):
        """Konfiguracja początkowa dla testów"""
        self.client = APIClient()
        
        # URL do logowania i rejestracji
        self.login_url = reverse('token_obtain_pair')
        self.register_url = reverse('register')
        
        # Dane testowego użytkownika
        self.user_data = {
            'email': 'testuser@example.com',
            'username': 'testuser',
            'password': 'TestPassword123!',
            'display_name': 'Test User',
            'study_consent': True
        }
        
        # pierwszy poziom XP
        self.level_1 = ExperienceLevel.objects.create(
            level_number=1,
            required_xp=0,
            name='Początkujący',
            description='Pierwszy poziom'
        )
        
        # drugi poziom XP
        self.level_2 = ExperienceLevel.objects.create(
            level_number=2,
            required_xp=50,
            name='Nowicjusz',
            description='Drugi poziom'
        )
        
        # wariant grywalizacji POINTS_AND_LEVELS – pobierz lub utwórz
        self.variant, _ = GamificationVariant.objects.get_or_create(
            variant_type=VariantType.POINTS_AND_LEVELS,
            defaults={
                'display_name': 'Points',
                'description': 'Variant Points',
                'config': {},
                'is_active': True,
            }
        )
        
        # ścieżka grywalizacji – pobierz lub utwórz
        self.path, _ = Path.objects.get_or_create(
            code_name='OAZA_SPOKOJU',
            defaults={'display_name': 'Oaza Spokoju', 'description': 'Opis'}
        )
    
    def test_first_login_gives_xp(self):
        """Test sprawdzający czy pierwsze logowanie przyznaje XP"""
        
        # 1. Zarejestruj użytkownika
        response = self.client.post(self.register_url, self.user_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Pobierz utworzonego użytkownika
        user = User.objects.get(email=self.user_data['email'])
        self.assertTrue(
            UserActivity.objects.filter(
                user=user,
                activity_type=ActivityType.USER_REGISTERED,
            ).exists()
        )
        
        # 2. Sprawdź że first_login_rewarded = False
        self.assertFalse(user.first_login_rewarded)
        
        # Utwórz GamificationUserAssignment (wymagane przez system grywalizacji)
        assignment = GamificationUserAssignment.objects.create(
            user=user,
            variant=self.variant
        )
        
        # Sprawdź XP przed pierwszym logowaniem (powinno być 25 XP za rejestrację)
        user_experience, created = UserExperience.objects.get_or_create(
            user=user,
            defaults={
                'current_level': self.level_1, 
                'total_xp': 25,  # XP za rejestrację
                'xp_to_next_level': self.level_2.required_xp
            }
        )
        initial_xp = user_experience.total_xp
        self.assertEqual(initial_xp, 25)
        
        # 3. Zaloguj użytkownika pierwszy raz
        login_data = {
            'email': self.user_data['email'],
            'password': self.user_data['password']
        }
        response = self.client.post(self.login_url, login_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # 4. Sprawdź że użytkownik dostał XP za pierwsze logowanie
        user.refresh_from_db()
        user_experience.refresh_from_db()
        
        self.assertTrue(user.first_login_rewarded)
        self.assertEqual(user_experience.total_xp, initial_xp + 15)  # +15 XP za pierwsze logowanie
        self.assertTrue(
            UserActivity.objects.filter(
                user=user,
                activity_type=ActivityType.FIRST_LOGIN_REWARDED,
            ).exists()
        )
        
        # 5. Zaloguj ponownie i sprawdź że nie dostał więcej XP
        response = self.client.post(self.login_url, login_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        user_experience.refresh_from_db()
        self.assertEqual(user_experience.total_xp, initial_xp + 15)  # XP się nie zmieniło
    
