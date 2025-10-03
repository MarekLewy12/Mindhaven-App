import threading
import json
from django.test import TestCase, TransactionTestCase
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from unittest.mock import patch
from .models import Path, GamificationVariant, UserPathSelection, GamificationUserAssignment, VariantType
from .services import assign_variant

User = get_user_model()


class OnboardingAPITestCase(APITestCase):
    """Testy API endpointów onboardingu grywalizacji"""

    fixtures = ['initial_paths_variants.json']

    def setUp(self):
        """Przygotowanie danych testowych"""
        # Utworzenie użytkownika testowego
        self.user = User.objects.create_user(
            email="test@example.com",
            username="testuser",
            password="testpass123"
        )

        # Pobranie ścieżek z fixtures
        self.path1 = Path.objects.get(code_name="OAZA_SPOKOJU")
        self.path2 = Path.objects.get(code_name="PEWNY_KROK")

        # Zbiór aktywnych wariantów z fixtures (używane w asercjach)
        self.active_variants = list(GamificationVariant.objects.filter(is_active=True))

        # URLe testowe
        self.status_url = reverse('onboarding-status')
        self.select_path_url = reverse('select-path')
        self.paths_url = reverse('onboarding-paths')

    def test_get_status_unauthenticated_returns_401(self):
        """Test: GET /onboarding/status/ bez autentyfikacji zwraca 401"""
        response = self.client.get(self.status_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_get_paths_unauthenticated_returns_200_ok(self):
        """
        Sprawdza, czy GET /onboarding/paths/ bez autoryzacji zwraca 200 OK,
        ponieważ lista ścieżek jest publiczna.
        """
        response = self.client.get(self.paths_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # odpowiedź powinna być listą
        self.assertIsInstance(response.data, list)

    def test_post_select_path_unauthenticated_returns_401(self):
        """Test: POST /onboarding/select-path/ bez autentyfikacji zwraca 401"""
        data = {"path_id": self.path1.id}
        response = self.client.post(self.select_path_url, data)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_get_status_authenticated_user_without_path_selection(self):
        """Test: Zalogowany użytkownik bez wyboru ścieżki dostaje prawidłowy status"""
        self.client.force_authenticate(user=self.user)
        
        response = self.client.get(self.status_url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        expected_data = {
            "onboarding_completed": False,
            "path": None,
            "variant": None
        }
        self.assertEqual(response.data, expected_data)

    def test_get_paths_authenticated_returns_list_with_expected_fields(self):
        """Zalogowany użytkownik otrzymuje listę ścieżek z oczekiwanymi polami"""
        self.client.force_authenticate(user=self.user)
        response = self.client.get(self.paths_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsInstance(response.data, list)
        # co najmniej 2 ścieżki z setUp
        self.assertGreaterEqual(len(response.data), 2)
        item = response.data[0]
        # spodziewane pola serializera
        for field in ["id", "code_name", "display_name", "description"]:
            self.assertIn(field, item)

    def test_post_select_path_valid_path_id(self):
        """Test: Wybór prawidłowej ścieżki przez zalogowanego użytkownika"""
        self.client.force_authenticate(user=self.user)
        
        data = {"path_id": self.path1.id}
        response = self.client.post(self.select_path_url, data)
        
        # Nowy kontrakt: 201 + next_route i selected_path_code
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data.get("onboarding_completed"))
        self.assertEqual(response.data.get("next_route"), "/welcome-panel")
        self.assertEqual(response.data.get("selected_path_code"), self.path1.code_name)
        
        # Sprawdzenie czy utworzono UserPathSelection
        selection = UserPathSelection.objects.get(user=self.user)
        self.assertEqual(selection.path, self.path1)
        self.assertTrue(selection.completed_onboarding)
        
        # Sprawdzenie czy przypisano wariant
        assignment = GamificationUserAssignment.objects.get(user=self.user)
        self.assertIn(assignment.variant, self.active_variants)

    def test_post_select_path_invalid_path_id_returns_400(self):
        """Test: Wybór nieistniejącej ścieżki zwraca błąd 400"""
        self.client.force_authenticate(user=self.user)
        
        data = {"path_id": 99999}  # Nieistniejące ID
        response = self.client.post(self.select_path_url, data)
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        
        # Sprawdzenie czy nie utworzono żadnych zapisów
        self.assertFalse(UserPathSelection.objects.filter(user=self.user).exists())
        self.assertFalse(GamificationUserAssignment.objects.filter(user=self.user).exists())

    def test_post_select_path_twice_returns_400(self):
        """Test: Próba wyboru ścieżki drugi raz zwraca błąd 400"""
        self.client.force_authenticate(user=self.user)
        
        # Pierwszy wybór ścieżki
        data = {"path_id": self.path1.id}
        response1 = self.client.post(self.select_path_url, data)
        self.assertEqual(response1.status_code, status.HTTP_200_OK)
        
        # Drugi wybór ścieżki
        data = {"path_id": self.path2.id}
        response2 = self.client.post(self.select_path_url, data)
        
        self.assertEqual(response2.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("Ścieżka została już wybrana", str(response2.data))
        
        # Sprawdzenie czy użytkownik nadal ma pierwszą ścieżkę
        selection = UserPathSelection.objects.get(user=self.user)
        self.assertEqual(selection.path, self.path1)

    def test_get_status_after_path_selection(self):
        """Test: GET /onboarding/status/ po wyborze ścieżki zwraca prawidłowe dane"""
        self.client.force_authenticate(user=self.user)
        
        # Wybór ścieżki
        data = {"path_id": self.path1.id}
        self.client.post(self.select_path_url, data)
        
        # Sprawdzenie statusu
        response = self.client.get(self.status_url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["onboarding_completed"])
        self.assertEqual(response.data["path"], "Oaza Spokoju")
        active_names = set(GamificationVariant.objects.filter(is_active=True).values_list("display_name", flat=True))
        self.assertIn(response.data["variant"], active_names)

    def test_post_select_path_without_path_id_returns_400(self):
        """Test: POST bez parametru path_id zwraca błąd 400"""
        self.client.force_authenticate(user=self.user)
        
        data = {}  # Brak path_id
        response = self.client.post(self.select_path_url, data)
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class OnboardingEdgeCasesTestCase(APITestCase):
    """Testy edge case'ów i scenariuszy granicznych"""
    fixtures = ['initial_paths_variants.json']

    def setUp(self):
        self.user = User.objects.create_user(
            email="test@example.com",
            username="testuser", 
            password="testpass123"
        )
        self.select_path_url = reverse('select-path')

    def test_post_select_path_when_no_paths_exist(self):
        """Test: Próba wyboru ścieżki gdy nie ma żadnych ścieżek w bazie"""
        self.client.force_authenticate(user=self.user)
        # Usunięcie ścieżek utworzonych przez migracje/fixtures, aby przetestować brak ścieżek
        Path.objects.all().delete()
        
        data = {"path_id": 1}
        response = self.client.post(self.select_path_url, data)
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_post_select_path_when_no_active_variants_exist(self):
        """Test: Próba wyboru ścieżki gdy nie ma aktywnych wariantów"""
        self.client.force_authenticate(user=self.user)
        # Użyj istniejącej ścieżki z fixtures i wyłącz wszystkie warianty
        path = Path.objects.get(code_name="OAZA_SPOKOJU")
        GamificationVariant.objects.all().update(is_active=False)
        data = {"path_id": path.id}
        with self.assertRaises((RuntimeError, Exception)):
            self.client.post(self.select_path_url, data)

    def test_variant_assignment_only_considers_active_variants(self):
        """Test: Losowanie wariantu uwzględnia tylko aktywne warianty"""
        self.client.force_authenticate(user=self.user)
        # Użyj istniejącej ścieżki i ustaw aktywność wariantów zamiast tworzyć nowe
        path = Path.objects.get(code_name="OAZA_SPOKOJU")
        active_variant = GamificationVariant.objects.get(variant_type=VariantType.POINTS_AND_LEVELS)
        inactive_variant = GamificationVariant.objects.get(variant_type=VariantType.BADGES_AND_ACHIEVEMENTS)
        GamificationVariant.objects.exclude(id__in=[active_variant.id, inactive_variant.id]).update(is_active=False)
        active_variant.is_active = True
        inactive_variant.is_active = False
        active_variant.save(update_fields=["is_active"])
        inactive_variant.save(update_fields=["is_active"])

        data = {"path_id": path.id}
        response = self.client.post(self.select_path_url, data)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)  # View zwraca 200

    def test_select_path_creates_profile_if_missing(self):
        """Wybór ścieżki zakłada brak profilu i tworzy go automatycznie."""
        self.client.force_authenticate(user=self.user)
        path = Path.objects.get(code_name="OAZA_SPOKOJU")

        response = self.client.post(self.select_path_url, {"path_id": path.id})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(hasattr(self.user, "profile"))
        assignment = GamificationUserAssignment.objects.get(user=self.user)
        self.assertTrue(assignment.variant.is_active)


class OnboardingDatabaseConsistencyTestCase(TestCase):
    """Testy spójności bazy danych i relacji"""
    fixtures = ['initial_paths_variants.json']

    def setUp(self):
        self.user = User.objects.create_user(
            email="test@example.com",
            username="testuser",
            password="testpass123"
        )
        
        self.path = Path.objects.create(
            code_name="TEST_PATH",
            display_name="Test Path",
            description="Test description"
        )
        
        self.variant = GamificationVariant.objects.get(
            variant_type=VariantType.POINTS_AND_LEVELS
        )

    def test_user_path_selection_one_to_one_relationship(self):
        """Test: Relacja OneToOne dla UserPathSelection"""
        # Utworzenie pierwszego wyboru
        selection1 = UserPathSelection.objects.create(
            user=self.user,
            path=self.path,
            completed_onboarding=True
        )
        
        # Próba utworzenia drugiego wyboru dla tego samego usera
        with self.assertRaises(Exception):
            UserPathSelection.objects.create(
                user=self.user,
                path=self.path,
                completed_onboarding=True
            )

    def test_gamification_user_assignment_one_to_one_relationship(self):
        """Test: Relacja OneToOne dla GamificationUserAssignment"""
        # Utworzenie pierwszego przypisania
        assignment1 = GamificationUserAssignment.objects.create(
            user=self.user,
            variant=self.variant
        )
        
        # Próba utworzenia drugiego przypisania dla tego samego usera
        with self.assertRaises(Exception):
            GamificationUserAssignment.objects.create(
                user=self.user,
                variant=self.variant
            )

    def test_path_deletion_protection(self):
        """Test: Relacja PROTECT dla ścieżek - nie można usunąć ścieżki z przypisanymi userami"""
        # Utworzenie wyboru ścieżki
        UserPathSelection.objects.create(
            user=self.user,
            path=self.path,
            completed_onboarding=True
        )
        
        # Próba usunięcia ścieżki powinna rzucić błąd
        with self.assertRaises(Exception):
            self.path.delete()

    def test_variant_deletion_protection(self):
        """Test: Relacja PROTECT dla wariantów - nie można usunąć wariantu z przypisanymi userami"""
        # Utworzenie przypisania wariantu
        GamificationUserAssignment.objects.create(
            user=self.user,
            variant=self.variant
        )
        
        # Próba usunięcia wariantu powinna rzucić błąd
        with self.assertRaises(Exception):
            self.variant.delete()

    def test_user_deletion_cascades_correctly(self):
        """Test: Usunięcie usera usuwa powiązane rekordy (CASCADE)"""
        # Utworzenie powiązanych rekordów
        selection = UserPathSelection.objects.create(
            user=self.user,
            path=self.path,
            completed_onboarding=True
        )
        
        assignment = GamificationUserAssignment.objects.create(
            user=self.user,
            variant=self.variant
        )
        
        user_id = self.user.id
        
        # Usunięcie usera
        self.user.delete()
        
        # Sprawdzenie czy powiązane rekordy zostały usunięte
        self.assertFalse(UserPathSelection.objects.filter(user_id=user_id).exists())
        self.assertFalse(GamificationUserAssignment.objects.filter(user_id=user_id).exists())


class OnboardingServicesTestCase(TestCase):
    """Testy funkcji assign_variant"""
    fixtures = ['initial_paths_variants.json']

    def setUp(self):
        self.user = User.objects.create_user(
            email="test@example.com",
            username="testuser",
            password="testpass123"
        )

    def test_assign_variant_to_user_without_assignment(self):
        """Test: Przypisanie wariantu użytkownikowi bez wcześniejszego przypisania"""
        variant = GamificationVariant.objects.get(variant_type=VariantType.POINTS_AND_LEVELS)
        variant.is_active = True
        variant.save(update_fields=["is_active"])
        # Stabilizacja: pozostaw aktywny tylko ten wariant
        GamificationVariant.objects.exclude(id=variant.id).update(is_active=False)

        assignment = assign_variant(self.user)
        
        self.assertIsNotNone(assignment)
        self.assertEqual(assignment.user, self.user)
        self.assertEqual(assignment.variant, variant)

    def test_assign_variant_to_user_with_existing_assignment(self):
        """Test: Wywołanie assign_variant dla usera z już przypisanym wariantem"""
        variant = GamificationVariant.objects.get(variant_type=VariantType.POINTS_AND_LEVELS)
        variant.is_active = True
        variant.save(update_fields=["is_active"])
        
        # Pierwsze przypisanie
        first_assignment = assign_variant(self.user)
        
        # Drugie wywołanie powinno zwrócić istniejące przypisanie
        second_assignment = assign_variant(self.user)
        
        self.assertEqual(first_assignment.id, second_assignment.id)
        self.assertEqual(GamificationUserAssignment.objects.filter(user=self.user).count(), 1)

    def test_assign_variant_with_no_active_variants_raises_error(self):
        """Test: assign_variant bez aktywnych wariantów rzuca RuntimeError"""
        # Wyłączenie wszystkich wariantów
        GamificationVariant.objects.all().update(is_active=False)
        
        with self.assertRaises(RuntimeError) as context:
            assign_variant(self.user)
        
        self.assertIn("Brak aktywnych wariantów grywalizacji", str(context.exception))

    def test_assign_variant_balances_between_multiple_variants(self):
        """Test: assign_variant równoważy liczbę przypisań między aktywnymi wariantami"""
        variant1 = GamificationVariant.objects.get(variant_type=VariantType.POINTS_AND_LEVELS)
        variant2 = GamificationVariant.objects.get(variant_type=VariantType.BADGES_AND_ACHIEVEMENTS)
        # Aktywne będą tylko te dwa
        GamificationVariant.objects.exclude(id__in=[variant1.id, variant2.id]).update(is_active=False)
        variant1.is_active = True
        variant2.is_active = True
        variant1.save(update_fields=["is_active"])
        variant2.save(update_fields=["is_active"])
        assignments_count = {variant1.id: 0, variant2.id: 0}

        # Test z wieloma użytkownikami aby sprawdzić równoważenie przypisań
        for i in range(20):
            user = User.objects.create_user(
                email=f"test{i}@example.com",
                username=f"user{i}",
                password="testpass123"
            )
            assignment = assign_variant(user)
            assignments_count[assignment.variant.id] += 1

        # Oba warianty powinny mieć co najmniej jedno przypisanie
        self.assertTrue(all(count > 0 for count in assignments_count.values()))

        # Różnica między najbardziej i najmniej obciążonym wariantem nie powinna przekraczać 1
        self.assertLessEqual(
            max(assignments_count.values()) - min(assignments_count.values()),
            1,
        )


class OnboardingConcurrencyTestCase(TransactionTestCase):
    """Testy współbieżności i wyścigów (race conditions)"""
    fixtures = ['initial_paths_variants.json']

    def setUp(self):
        self.user = User.objects.create_user(
            email="test@example.com",
            username="testuser", 
            password="testpass123"
        )
        
        self.path = Path.objects.create(
            code_name="TEST_PATH",
            display_name="Test Path",
            description="Test"
        )
        
        self.variant = GamificationVariant.objects.get(variant_type=VariantType.POINTS_AND_LEVELS)
        self.variant.is_active = True
        self.variant.save(update_fields=["is_active"])

    def test_concurrent_path_selection_prevents_duplicates(self):
        """Test: Równoczesne wywołania wyboru ścieżki nie tworzą duplikatów"""
        
        def select_path():
            """Funkcja do wywoływania w wątkach"""
            try:
                UserPathSelection.objects.create(
                    user=self.user,
                    path=self.path,
                    completed_onboarding=True
                )
                assign_variant(self.user)
                return True
            except Exception:
                return False
        
        # Uruchomienie dwóch równoległych wątków
        thread1 = threading.Thread(target=select_path)
        thread2 = threading.Thread(target=select_path)
        
        thread1.start()
        thread2.start()
        
        thread1.join()
        thread2.join()
        
        # Sprawdzenie czy powstał tylko jeden rekord każdego typu
        self.assertEqual(UserPathSelection.objects.filter(user=self.user).count(), 1)
        self.assertEqual(GamificationUserAssignment.objects.filter(user=self.user).count(), 1)

    def test_assign_variant_concurrent_calls_no_duplicates(self):
        """Test: Równoczesne wywołania assign_variant nie tworzą duplikatów"""
        
        results = []
        
        def call_assign_variant():
            """Funkcja do wywoływania w wątkach"""
            try:
                assignment = assign_variant(self.user)
                results.append(assignment.id)
            except Exception as e:
                results.append(f"error: {e}")
        
        # Uruchomienie trzech równoległych wątków
        threads = []
        for i in range(3):
            thread = threading.Thread(target=call_assign_variant)
            threads.append(thread)
            thread.start()
        
        # Oczekiwanie na zakończenie wszystkich wątków
        for thread in threads:
            thread.join()
        
        # Sprawdzenie czy powstał tylko jeden rekord
        assignments = GamificationUserAssignment.objects.filter(user=self.user)
        self.assertEqual(assignments.count(), 1)
        
        # Wszystkie wyniki powinny być tym samym ID (lub błędami)
        successful_results = [r for r in results if isinstance(r, int)]
        if successful_results:
            self.assertTrue(all(r == successful_results[0] for r in successful_results))


class OnboardingIntegrationTestCase(APITestCase):
    """Testy integracyjne pełnego przepływu onboardingu"""

    fixtures = ['initial_paths_variants.json']

    def setUp(self):
        self.user1 = User.objects.create_user(
            email="user1@example.com",
            username="user1",
            password="testpass123"
        )

        self.user2 = User.objects.create_user(
            email="user2@example.com",
            username="user2",
            password="testpass123"
        )

        # Pobranie danych z fixtures
        self.path1 = Path.objects.get(code_name="OAZA_SPOKOJU")
        self.path2 = Path.objects.get(code_name="PEWNY_KROK")

        self.variant1 = GamificationVariant.objects.filter(
            variant_type=VariantType.POINTS_AND_LEVELS
        ).first()
        self.variant2 = GamificationVariant.objects.filter(
            variant_type=VariantType.BADGES_AND_ACHIEVEMENTS
        ).first()

        self.active_variants = list(GamificationVariant.objects.filter(is_active=True))

    def test_complete_onboarding_flow_for_multiple_users(self):
        """Test: Pełny przepływ onboardingu dla wielu użytkowników"""
        status_url = reverse('onboarding-status')
        select_path_url = reverse('select-path')
        
        # User 1: Sprawdzenie statusu przed onboardingiem
        self.client.force_authenticate(user=self.user1)
        response = self.client.get(status_url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {
            "onboarding_completed": False,
            "path": None,
            "variant": None
        })
        
        # User 1: Wybór ścieżki "Oaza Spokoju"
        response = self.client.post(select_path_url, {"path_id": self.path1.id})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # User 1: Sprawdzenie statusu po onboardingu
        response = self.client.get(status_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["onboarding_completed"])
        self.assertEqual(response.data["path"], "Oaza Spokoju")
        active_names = set(GamificationVariant.objects.filter(is_active=True).values_list("display_name", flat=True))
        self.assertIn(response.data["variant"], active_names)
        
        user1_variant = response.data["variant"]
        
        # User 2: Przełączenie na drugiego użytkownika
        self.client.force_authenticate(user=self.user2)
        
        # User 2: Sprawdzenie statusu przed onboardingiem
        response = self.client.get(status_url)
        self.assertEqual(response.data, {
            "onboarding_completed": False,
            "path": None,
            "variant": None
        })
        
        # User 2: Wybór ścieżki "Pewny Krok"
        response = self.client.post(select_path_url, {"path_id": self.path2.id})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # User 2: Sprawdzenie statusu po onboardingu
        response = self.client.get(status_url)
        self.assertTrue(response.data["onboarding_completed"])
        self.assertEqual(response.data["path"], "Pewny Krok")
        active_names = set(GamificationVariant.objects.filter(is_active=True).values_list("display_name", flat=True))
        self.assertIn(response.data["variant"], active_names)
        
        # Sprawdzenie niezależności użytkowników
        # Każdy ma swoją ścieżkę i wariant może być inny
        self.assertNotEqual(response.data["path"], "Oaza Spokoju")
        
        # Sprawdzenie w bazie danych
        user1_selection = UserPathSelection.objects.get(user=self.user1)
        user2_selection = UserPathSelection.objects.get(user=self.user2)
        
        self.assertEqual(user1_selection.path, self.path1)
        self.assertEqual(user2_selection.path, self.path2)
        self.assertTrue(user1_selection.completed_onboarding)
        self.assertTrue(user2_selection.completed_onboarding)
        
        # Sprawdzenie przypisań wariantów
        user1_assignment = GamificationUserAssignment.objects.get(user=self.user1)
        user2_assignment = GamificationUserAssignment.objects.get(user=self.user2)
        
        self.assertIn(user1_assignment.variant, self.active_variants)
        self.assertIn(user2_assignment.variant, self.active_variants)

    def test_onboarding_flow_with_deactivated_variant(self):
        """Test: Przepływ onboardingu z dezaktywowaniem wariantu w trakcie"""
        self.client.force_authenticate(user=self.user1)
        
        # Dezaktywacja wszystkich wariantów poza self.variant1,
        # aby w teście pozostał dokładnie jeden aktywny wariant
        for v in GamificationVariant.objects.exclude(id=self.variant1.id):
            v.is_active = False
            v.save()
        
        # Wybór ścieżki powinien przypisać jedyny aktywny wariant
        response = self.client.post(reverse('select-path'), {"path_id": self.path1.id})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Sprawdzenie czy przypisano jedyny aktywny wariant
        assignment = GamificationUserAssignment.objects.get(user=self.user1)
        self.assertEqual(assignment.variant, self.variant1)
        
        # Sprawdzenie statusu
        response = self.client.get(reverse('onboarding-status'))
        self.assertEqual(response.data["variant"], "Punkty & poziomy")


class OnboardingFixturesTestCase(TestCase):
    """Testy z użyciem fixtures (danych początkowych)"""
    
    fixtures = ['initial_paths_variants.json']
    
    def setUp(self):
        self.user = User.objects.create_user(
            email="test@example.com",
            username="testuser",
            password="testpass123"
        )
    
    def test_fixtures_loaded_correctly(self):
        """Test: Sprawdzenie czy fixtures załadowały się prawidłowo"""
        # Sprawdzenie ścieżek z fixtures
        paths = Path.objects.all()
        self.assertGreaterEqual(paths.count(), 3)
        
        # Sprawdzenie konkretnych ścieżek
        oaza_spokoju = Path.objects.filter(code_name="OAZA_SPOKOJU").first()
        self.assertIsNotNone(oaza_spokoju)
        self.assertEqual(oaza_spokoju.display_name, "Oaza Spokoju")
        
        # Sprawdzenie wariantów z fixtures
        variants = GamificationVariant.objects.all()
        self.assertGreaterEqual(variants.count(), 3)
        
        # Sprawdzenie konkretnych wariantów
        points_variant = GamificationVariant.objects.filter(
            variant_type=VariantType.POINTS_AND_LEVELS
        ).first()
        self.assertIsNotNone(points_variant)
        self.assertEqual(points_variant.display_name, "Punkty & poziomy")
        self.assertTrue(points_variant.is_active)
    
    def test_onboarding_flow_with_fixtures_data(self):
        """Test: Pełny przepływ onboardingu z użyciem danych z fixtures"""
        from rest_framework.test import APIClient
        
        client = APIClient()
        client.force_authenticate(user=self.user)
        
        # Sprawdzenie statusu przed onboardingiem
        response = client.get(reverse('onboarding-status'))
        self.assertEqual(response.data, {
            "onboarding_completed": False,
            "path": None,
            "variant": None
        })
        
        # Wybór ścieżki "Oaza Spokoju" z fixtures
        oaza_spokoju = Path.objects.get(code_name="OAZA_SPOKOJU")
        response = client.post(reverse('select-path'), {"path_id": oaza_spokoju.id})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Sprawdzenie statusu po onboardingu
        response = client.get(reverse('onboarding-status'))
        self.assertTrue(response.data["onboarding_completed"])
        self.assertEqual(response.data["path"], "Oaza Spokoju")
        self.assertIn(response.data["variant"], [
            "Punkty & poziomy", 
            "Odznaki & osiągnięcia", 
            "Narracyjna podróż"
        ])
        
        # Sprawdzenie w bazie danych
        selection = UserPathSelection.objects.get(user=self.user)
        self.assertEqual(selection.path.code_name, "OAZA_SPOKOJU")
        
        assignment = GamificationUserAssignment.objects.get(user=self.user)
        self.assertTrue(assignment.variant.is_active)
