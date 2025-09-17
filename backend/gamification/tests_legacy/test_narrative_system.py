from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

from onboarding.models import GamificationVariant, GamificationUserAssignment, VariantType
from .models import StoryChapter, UserStoryProgress
from tools.models import StressJournal, ConfidenceBuilder, InnerCriticReframer

User = get_user_model()


class NarrativeSystemTestCase(TestCase):
    fixtures = ['initial_paths_variants.json']
    def setUp(self):
        """Przygotowanie danych testowych przed każdym testem"""
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="narrative_test@example.com",
            username="narrativeuser",
            password="testpass123"
        )
        
        # Logowanie użytkownika
        self.client.force_authenticate(user=self.user)

        # Utworzenie wariantu gamifikacji punktowej dla testów porównawczych
        self.points_variant = GamificationVariant.objects.get(
            variant_type="POINTS_AND_LEVELS"
        )

    def test_narrative_journey_progression(self):
        """Test: Sprawdza pełen cykl systemu narracji - od przypisania do wariantu po postęp w fabule."""
        print("\n=== TEST SYSTEMU NARRACJI ===")
        
        # Krok 1: Pobranie lub utworzenie wariantu narracyjnego
        narrative_variant, _ = GamificationVariant.objects.get_or_create(
            variant_type=VariantType.NARRATIVE_JOURNEY,
            defaults={
                "display_name": "Narracyjna Podróż",
                "description": "Wariant z fabułą i rozdziałami",
                "config": {"theme": "personal_growth"},
            },
        )
        
        # Krok 2: Stworzenie rozdziałów fabularnych
        chapter1 = StoryChapter.objects.create(
            chapter_number=1,
            title="Początek Podróży",
            description="Pierwszy krok w kierunku rozwoju osobistego",
            unlock_criteria={}  # Pierwszy rozdział dostępny od razu
        )
        
        chapter2 = StoryChapter.objects.create(
            chapter_number=2,
            title="Poznanie Stresu",
            description="Zrozumienie swoich reakcji na stres",
            unlock_criteria={
                "tool": "StressJournal",
                "count": 2
            }
        )
        
        chapter3 = StoryChapter.objects.create(
            chapter_number=3,
            title="Budowanie Pewności",
            description="Odkrywanie swoich mocnych stron",
            unlock_criteria={
                "tool": "ConfidenceBuilder", 
                "count": 3
            }
        )
        
        chapter4 = StoryChapter.objects.create(
            chapter_number=4,
            title="Transformacja Myśli",
            description="Przepisywanie negatywnych wzorców myślowych",
            unlock_criteria={
                "tool": "InnerCriticReframer",
                "count": 2
            }
        )
        
        # Krok 3: Stworzenie nowego użytkownika dla testu narracji
        narrative_user = User.objects.create_user(
            email="narrative_test_user@example.com",
            username="narrativetestuser",
            password="testpass123"
        )
        
        # Krok 4: Przypisanie wariantu narracyjnego do użytkownika
        GamificationUserAssignment.objects.create(
            user=narrative_user,
            variant=narrative_variant
        )
        
        # Krok 5: Sprawdzenie, że użytkownik zaczyna od pierwszego rozdziału
        # (inicjalizacja powinna nastąpić automatycznie przez system)
        client = APIClient()
        client.force_authenticate(user=narrative_user)
        
        # Wykonanie pierwszej akcji, która powinna zainicjalizować postęp narracji
        data = {
            "situation_description": "Pierwsza sytuacja stresowa",
            "stress_level": "MEDIUM",
            "coping_strategy": "Oddychanie",
            "strategy_effectiveness": 6
        }
        response = client.post('/api/v1/tools/stressjournal/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie, czy postęp narracji został utworzony i użytkownik jest w rozdziale 1
        story_progress = UserStoryProgress.objects.get(user=narrative_user)
        self.assertEqual(story_progress.current_chapter.chapter_number, 1)
        print(f"✓ Użytkownik rozpoczął podróż w rozdziale: {story_progress.current_chapter.title}")
        
        # Krok 6: Wykonanie drugiego wpisu w dzienniku stresu (łącznie 2)
        data2 = {
            "situation_description": "Druga sytuacja stresowa, znacznie bardziej skomplikowana",
            "stress_level": "HIGH",
            "coping_strategy": "Medytacja i głębokie oddychanie",
            "strategy_effectiveness": 8
        }
        response2 = client.post('/api/v1/tools/stressjournal/', data2)
        self.assertEqual(response2.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie postępu - powinien przejść do rozdziału 2
        story_progress.refresh_from_db()
        self.assertEqual(story_progress.current_chapter.chapter_number, 2)
        print(f"✓ Po 2 wpisach w dzienniku stresu, użytkownik przeszedł do: {story_progress.current_chapter.title}")
        
        # Krok 7: Sprawdzenie, że użytkownik nie przechodzi dalej bez spełnienia warunków
        # Dodanie jednego wpisu ConfidenceBuilder (wymagane 3)
        confidence_data = {
            "success_title": "Pierwszy sukces",
            "success_description": "Udało mi się coś osiągnąć",
            "strengths_identified": "Determinacja",
            "confidence_boost": 7
        }
        client.post('/api/v1/tools/confidencebuilder/', confidence_data)
        
        story_progress.refresh_from_db()
        self.assertEqual(story_progress.current_chapter.chapter_number, 2)  # Nadal w rozdziale 2
        print("✓ Po 1 wpisie ConfidenceBuilder - nadal w rozdziale 2 (wymagane 3)")
        
        # Krok 8: Dodanie pozostałych wpisów ConfidenceBuilder
        for i in range(2):
            confidence_data = {
                "success_title": f"Sukces {i+2}",
                "success_description": f"Kolejne osiągnięcie nr {i+2}",
                "strengths_identified": "Wytrwałość i odwaga",
                "confidence_boost": 8
            }
            client.post('/api/v1/tools/confidencebuilder/', confidence_data)
        
        # Sprawdzenie postępu - powinien przejść do rozdziału 3
        story_progress.refresh_from_db()
        self.assertEqual(story_progress.current_chapter.chapter_number, 3)
        print(f"✓ Po 3 wpisach ConfidenceBuilder, użytkownik przeszedł do: {story_progress.current_chapter.title}")
        
        # Krok 9: Dodanie wpisów InnerCriticReframer (wymagane 2)
        critic_data1 = {
            "critic_statement": "Nie jestem wystarczająco dobry",
            "user_reframed_narrative": "Każdy ma swoje tempo rozwoju i to jest normalne"
        }
        client.post('/api/v1/tools/innercriticreframer/', critic_data1)
        
        critic_data2 = {
            "critic_statement": "Zawsze popełniam błędy",
            "user_reframed_narrative": "Błędy to część procesu uczenia się i pozwalają mi rosnąć"
        }
        client.post('/api/v1/tools/innercriticreframer/', critic_data2)
        
        # Sprawdzenie postępu - powinien przejść do rozdziału 4
        story_progress.refresh_from_db()
        self.assertEqual(story_progress.current_chapter.chapter_number, 4)
        print(f"✓ Po 2 wpisach InnerCriticReframer, użytkownik przeszedł do: {story_progress.current_chapter.title}")
        
        # Krok 10: Sprawdzenie, że użytkownik nie może przejść dalej (brak rozdziału 5)
        # Dodanie dodatkowego wpisu - postęp nie powinien się zmienić
        extra_data = {
            "situation_description": "Dodatkowa sytuacja",
            "stress_level": "LOW",
            "coping_strategy": "Relaksacja",
            "strategy_effectiveness": 9
        }
        client.post('/api/v1/tools/stressjournal/', extra_data)
        
        story_progress.refresh_from_db()
        self.assertEqual(story_progress.current_chapter.chapter_number, 4)  # Nadal w rozdziale 4
        print("✓ Brak kolejnego rozdziału - użytkownik pozostaje w rozdziale 4")
        
        # Krok 11: Sprawdzenie całkowitej liczby użytych narzędzi
        stress_count = StressJournal.objects.filter(user=narrative_user).count()
        confidence_count = ConfidenceBuilder.objects.filter(user=narrative_user).count()
        critic_count = InnerCriticReframer.objects.filter(user=narrative_user).count()
        
        print(f"✓ Podsumowanie aktywności:")
        print(f"  - Wpisy w dzienniku stresu: {stress_count}")
        print(f"  - Wpisy budowania pewności: {confidence_count}")
        print(f"  - Wpisy przepisywania krytyka: {critic_count}")
        
        # Weryfikacja końcowa
        self.assertEqual(stress_count, 3)  # 2 wymagane + 1 dodatkowy
        self.assertEqual(confidence_count, 3)  # dokładnie wymagane
        self.assertEqual(critic_count, 2)  # dokładnie wymagane
        
        print("✓ Test systemu narracji zakończony sukcesem! Użytkownik przeszedł całą dostępną fabułę.")
        print("=== KONIEC TESTU NARRACJI ===\n")

    def test_narrative_edge_cases_and_mixed_variants(self):
        """Test: Sprawdza edge case'y systemu narracji i mieszanie wariantów."""
        print("\n=== TEST EDGE CASES NARRACJI ===")
        
        # Test 1: Użytkownik z wariantem POINTS_AND_LEVELS nie powinien mieć postępu narracji
        points_user = User.objects.create_user(
            email="points_user@example.com",
            username="pointsuser",
            password="testpass123"
        )
        
        # Użycie istniejącego wariantu POINTS_AND_LEVELS z setUp
        GamificationUserAssignment.objects.create(
            user=points_user,
            variant=self.points_variant
        )
        
        client_points = APIClient()
        client_points.force_authenticate(user=points_user)
        
        # Wykonanie akcji przez użytkownika z wariantem punktowym
        data = {
            "situation_description": "Test bez narracji",
            "stress_level": "MEDIUM",
            "coping_strategy": "Test",
            "strategy_effectiveness": 7
        }
        response = client_points.post('/api/v1/tools/stressjournal/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie, że nie został utworzony postęp narracji
        story_progress_count = UserStoryProgress.objects.filter(user=points_user).count()
        self.assertEqual(story_progress_count, 0)
        print("✓ Użytkownik z wariantem POINTS_AND_LEVELS nie ma postępu narracji")
        
        # Test 2: Pobranie lub utworzenie wariantu narracyjnego dla testów
        narrative_variant, _ = GamificationVariant.objects.get_or_create(
            variant_type=VariantType.NARRATIVE_JOURNEY,
            defaults={
                "display_name": "Test Narracyjny",
                "description": "Wariant testowy dla narracji",
                "config": {},
            },
        )
        
        # Test 3: Sprawdzenie zachowania gdy brak rozdziałów dla użytkownika narracyjnego
        narrative_user = User.objects.create_user(
            email="narrative_user_empty@example.com",
            username="narrativeuserempty",
            password="testpass123"
        )
        
        GamificationUserAssignment.objects.create(
            user=narrative_user,
            variant=narrative_variant
        )
        
        # Sprawdzenie, że nie ma rozdziałów
        chapter_count = StoryChapter.objects.count()
        self.assertEqual(chapter_count, 0)
        
        client_narrative = APIClient()
        client_narrative.force_authenticate(user=narrative_user)
        
        # Wykonanie akcji gdy brak rozdziałów
        data_narrative = {
            "situation_description": "Test bez rozdziałów",
            "stress_level": "HIGH",
            "coping_strategy": "Medytacja",
            "strategy_effectiveness": 8
        }
        response_narrative = client_narrative.post('/api/v1/tools/stressjournal/', data_narrative)
        self.assertEqual(response_narrative.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie, że nie został utworzony postęp narracji gdy brak rozdziałów
        story_progress_count_empty = UserStoryProgress.objects.filter(user=narrative_user).count()
        self.assertEqual(story_progress_count_empty, 0)
        print("✓ Brak postępu narracji gdy nie ma dostępnych rozdziałów")
        
        # Test 4: Dodanie rozdziałów i sprawdzenie nieznanych kryteriów
        chapter_test = StoryChapter.objects.create(
            chapter_number=1,
            title="Test Chapter",
            description="Test",
            unlock_criteria={}
        )
        
        chapter_unknown = StoryChapter.objects.create(
            chapter_number=2,
            title="Unknown Criteria",
            description="Test nieznanych kryteriów",
            unlock_criteria={
                "tool": "UnknownTool",  # Nieistniejące narzędzie
                "count": 1
            }
        )
        
        # Wykonanie akcji - system powinien zainicjalizować użytkownika w rozdziale 1
        response_unknown = client_narrative.post('/api/v1/tools/stressjournal/', data_narrative)
        self.assertEqual(response_unknown.status_code, status.HTTP_201_CREATED)
        
        story_progress = UserStoryProgress.objects.get(user=narrative_user)
        self.assertEqual(story_progress.current_chapter.chapter_number, 1)
        print("✓ Użytkownik rozpoczyna w rozdziale 1 i pozostaje tam przy nieznanych kryteriach")
        
        # Test 5: Sprawdzenie nieprawidłowych kryteriów
        chapter_invalid = StoryChapter.objects.create(
            chapter_number=3,
            title="Invalid Criteria",
            description="Test nieprawidłowych kryteriów",
            unlock_criteria={
                "invalid_key": "invalid_value",  # Nieprawidłowe klucze
                "count": None  # Nieprawidłowy count
            }
        )
        
        # Ręczna aktualizacja do rozdziału 2 dla testu
        story_progress.current_chapter = chapter_unknown
        story_progress.save()
        
        # Wykonanie akcji - użytkownik powinien zostać w rozdziale 2
        response_invalid = client_narrative.post('/api/v1/tools/stressjournal/', data_narrative)
        self.assertEqual(response_invalid.status_code, status.HTTP_201_CREATED)
        
        story_progress.refresh_from_db()
        self.assertEqual(story_progress.current_chapter.chapter_number, 2)
        print("✓ Użytkownik pozostaje w rozdziale 2 przy nieprawidłowych kryteriach")
        
        # Test 6: Sprawdzenie użytkownika bez przypisania wariantu
        no_variant_user = User.objects.create_user(
            email="no_variant@example.com",
            username="novariantuser",
            password="testpass123"
        )
        
        client_no_variant = APIClient()
        client_no_variant.force_authenticate(user=no_variant_user)
        
        # Wykonanie akcji przez użytkownika bez wariantu
        response_no_variant = client_no_variant.post('/api/v1/tools/stressjournal/', data_narrative)
        self.assertEqual(response_no_variant.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie, że nie ma postępu narracji
        story_progress_no_variant = UserStoryProgress.objects.filter(user=no_variant_user).count()
        self.assertEqual(story_progress_no_variant, 0)
        print("✓ Użytkownik bez przypisanego wariantu nie ma postępu narracji")
        
        print("=== KONIEC TESTÓW EDGE CASES ===\n")
