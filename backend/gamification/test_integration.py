from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

from onboarding.models import GamificationVariant, GamificationUserAssignment, VariantType
from .models import AchievementBadge, UserBadge, BadgeRarity, ExperienceLevel, UserExperience, StoryChapter, UserStoryProgress
from tools.models import StressJournal, ConfidenceBuilder, InnerCriticReframer, PositivePerspective, RelaxationTechnique

User = get_user_model()


class BadgeIntegrationTestCase(TestCase):
    def setUp(self):
        """Przygotowanie danych testowych przed każdym testem"""
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="integration_test@example.com",
            username="integrationuser",
            password="testpass123"
        )
        
        # Logowanie użytkownika
        self.client.force_authenticate(user=self.user)
        
        # Utworzenie pierwszego poziomu doświadczenia
        self.level1 = ExperienceLevel.objects.create(
            level_number=1,
            required_xp=0,
            name="Nowicjusz",
            description="Pierwszy poziom"
        )

        # Drugi poziom doświadczenia
        self.level2 = ExperienceLevel.objects.create(
            level_number=2,
            required_xp=100,
            name="Uczeń",
            description="Drugi poziom"
        )

        # Utworzenie wariantu gamifikacji
        self.gamification_variant = GamificationVariant.objects.create(
            variant_type="POINTS_AND_LEVELS",
            display_name="Podstawowy",
            description="Podstawowa wersja gamifikacji",
            config={}
        )

        # Przypisanie wariantu do użytkownika
        GamificationUserAssignment.objects.create(
            user=self.user,
            variant=self.gamification_variant
        )
        
        # Utworzenie odznaki testowej
        self.stress_badge = AchievementBadge.objects.create(
            name="Początkujący Dziennikarz Stresu",
            description="Stwórz 3 wpisy w dzienniku stresu",
            rarity=BadgeRarity.COMMON,
            criteria={
                "tool": "StressJournal",
                "type": "count",
                "threshold": 3
            }
        )
        
        self.confidence_badge = AchievementBadge.objects.create(
            name="Budowniczy Pewności",
            description="Stwórz 2 ćwiczenia budowania pewności siebie",
            rarity=BadgeRarity.COMMON,
            criteria={
                "tool": "ConfidenceBuilder",
                "type": "count",
                "threshold": 2
            }
        )

    def test_badge_awarded_via_stress_journal_api(self):
        """Test: Odznaka jest przyznawana po utworzeniu wpisu przez API"""
        # Sprawdzenie, że użytkownik nie ma żadnych odznak na początku
        self.assertEqual(UserBadge.objects.filter(user=self.user).count(), 0)
        
        # Utworzenie 3 wpisów przez API
        for i in range(3):
            data = {
                "situation_description": f"Stresująca sytuacja {i+1}",
                "stress_level": "MEDIUM",
                "coping_strategy": "Głębokie oddychanie",
                "strategy_effectiveness": 7
            }
            response = self.client.post('/api/v1/tools/stressjournal/', data)
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie, że użytkownik otrzymał odznakę
        user_badges = UserBadge.objects.filter(user=self.user)
        self.assertEqual(user_badges.count(), 1)
        self.assertEqual(user_badges.first().badge, self.stress_badge)

    def test_badge_awarded_via_confidence_builder_api(self):
        """Test: Odznaka jest przyznawana po utworzeniu ćwiczenia pewności siebie przez API"""
        # Sprawdzenie, że użytkownik nie ma żadnych odznak na początku
        self.assertEqual(UserBadge.objects.filter(user=self.user).count(), 0)
        
        # Utworzenie 2 ćwiczeń przez API
        for i in range(2):
            data = {
                "success_title": f"Sukces {i+1}",
                "success_description": "Opis mojego sukcesu",
                "strengths_identified": "Moje mocne strony",
                "confidence_boost": 8
            }
            response = self.client.post('/api/v1/tools/confidencebuilder/', data)
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie, że użytkownik otrzymał odznakę
        user_badges = UserBadge.objects.filter(user=self.user)
        self.assertEqual(user_badges.count(), 1)
        self.assertEqual(user_badges.first().badge, self.confidence_badge)

    def test_no_duplicate_badges_via_api(self):
        """Test: Odznaka nie jest przyznawana drugi raz przez API"""
        # Utworzenie 5 wpisów przez API (powyżej progu 3)
        for i in range(5):
            data = {
                "situation_description": f"Sytuacja {i+1}",
                "stress_level": "HIGH",
                "coping_strategy": "Medytacja",
                "strategy_effectiveness": 6
            }
            response = self.client.post('/api/v1/tools/stressjournal/', data)
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie, że użytkownik ma tylko jedną odznakę
        user_badges = UserBadge.objects.filter(user=self.user, badge=self.stress_badge)
        self.assertEqual(user_badges.count(), 1)

    def test_multiple_tools_multiple_badges_via_api(self):
        """Test: Użytkownik może zdobyć odznaki z różnych narzędzi przez API"""
        # Utworzenie wpisów w dzienniku stresu
        for i in range(3):
            data = {
                "situation_description": f"Stres {i+1}",
                "stress_level": "LOW",
                "coping_strategy": "Relaksacja",
                "strategy_effectiveness": 7
            }
            response = self.client.post('/api/v1/tools/stressjournal/', data)
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Utworzenie ćwiczeń budowania pewności siebie
        for i in range(2):
            data = {
                "success_title": f"Osiągnięcie {i+1}",
                "success_description": "Moje osiągnięcie",
                "strengths_identified": "Determinacja",
                "confidence_boost": 9
            }
            response = self.client.post('/api/v1/tools/confidencebuilder/', data)
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Sprawdzenie, że użytkownik otrzymał obie odznaki
        user_badges = UserBadge.objects.filter(user=self.user)
        self.assertEqual(user_badges.count(), 2)
        
        badge_names = [ub.badge.name for ub in user_badges]
        self.assertIn("Początkujący Dziennikarz Stresu", badge_names)
        self.assertIn("Budowniczy Pewności", badge_names)

    def test_xp_awarded_for_stress_journal_entry(self):
        """Test: Punkty XP są przyznawane po utworzeniu wpisu w Dzienniku Stresu."""
        # Za krótki opis użytkownik powinien dostać tylko punkty bazowe
        data_short = {
            "situation_description": "Krótki opis.",
            "stress_level": "MEDIUM",
            "coping_strategy": "Test",
            "strategy_effectiveness": 5
        }
        response_short = self.client.post('/api/v1/tools/stressjournal/', data_short)
        self.assertEqual(response_short.status_code, status.HTTP_201_CREATED)

        experience = UserExperience.objects.get(user=self.user)
        self.assertEqual(experience.total_xp, 10) # 10 punktów bazowych za wpis

        # Długi opis powinien dać dodatkowe punkty
        data_long = {
            "situation_description": "To jest bardzo, bardzo długi i refleksyjny opis sytuacji stresowej. Musi on mieć ponad 150 znaków, aby system mógł poprawnie przyznać dodatkowe punkty za głęboką refleksję, co właśnie teraz testujemy.",
            "stress_level": "HIGH",
            "coping_strategy": "Test bonusu",
            "strategy_effectiveness": 8
        }
        response_long = self.client.post('/api/v1/tools/stressjournal/', data_long)
        self.assertEqual(response_long.status_code, status.HTTP_201_CREATED)

        experience.refresh_from_db()
        
        # Oczekiwania: 10 (z pierwszej akcji) + 10 (baza za drugą) + 5 (bonus za drugą) = 25
        self.assertEqual(experience.total_xp, 25)

        print(f"\nTest przyznawania XP zakończony sukcesem! Końcowe XP: {experience.total_xp}")

    def test_xp_awarded_for_confidence_builder_entry(self):
        """Test: Punkty XP są przyznawane po utworzeniu wpisu w Pewnym Kroku."""
        # Za krótki opis użytkownik powinien dostać tylko punkty bazowe (15 XP)
        data_short = {
            "success_title": "Krótki sukces",
            "success_description": "Krótki opis.",
            "strengths_identified": "Determinacja",
            "confidence_boost": 7
        }
        response_short = self.client.post('/api/v1/tools/confidencebuilder/', data_short)
        self.assertEqual(response_short.status_code, status.HTTP_201_CREATED)

        experience = UserExperience.objects.get(user=self.user)
        self.assertEqual(experience.total_xp, 15)  # 15 punktów bazowych za wpis

        # Długi opis powinien dać dodatkowe punkty (15 + 5 = 20)
        data_long = {
            "success_title": "Wielki sukces w rozwoju osobistym",
            "success_description": "To jest bardzo długi i szczegółowy opis mojego sukcesu. Opisuję tutaj dokładnie jak udało mi się przezwyciężyć trudności i osiągnąć swój cel. Ten opis ma ponad 150 znaków, co powinno zapewnić mi bonus za głęboką refleksję nad moimi osiągnięciami.",
            "strengths_identified": "Wytrwałość, determinacja, umiejętność planowania",
            "confidence_boost": 9
        }
        response_long = self.client.post('/api/v1/tools/confidencebuilder/', data_long)
        self.assertEqual(response_long.status_code, status.HTTP_201_CREATED)

        experience.refresh_from_db()
        
        # Oczekiwania: 15 (z pierwszej akcji) + 15 (baza za drugą) + 5 (bonus za drugą) = 35
        self.assertEqual(experience.total_xp, 35)

        print(f"\nTest przyznawania XP dla Confidence Builder zakończony sukcesem! Końcowe XP: {experience.total_xp}")

    def test_xp_awarded_for_inner_critic_reframer_entry(self):
        """Test: Punkty XP są przyznawane po utworzeniu wpisu w Odbudowa Wewnętrznego Krytyka."""
        # Za krótkie przepisanie użytkownik powinien dostać tylko punkty bazowe (20 XP)
        data_short = {
            "critic_statement": "Nie potrafię nic zrobić dobrze",
            "context": "Po nieudanej prezentacji",
            "user_reframed_narrative": "Krótkie przepisanie."
        }
        response_short = self.client.post('/api/v1/tools/innercriticreframer/', data_short)
        self.assertEqual(response_short.status_code, status.HTTP_201_CREATED)

        experience = UserExperience.objects.get(user=self.user)
        self.assertEqual(experience.total_xp, 20)  # 20 punktów bazowych za wpis

        # Długie przepisanie powinno dać dodatkowe punkty (20 + 10 = 30)
        data_long = {
            "critic_statement": "Zawsze popełniam błędy i nigdy się nie nauczę",
            "context": "Po błędzie w pracy",
            "user_reframed_narrative": "Każdy popełnia błędy i to naturalna część procesu uczenia się. Moje błędy są cennym źródłem doświadczenia, które pozwala mi rosnąć i rozwijać się. Zamiast się obwiniać, mogę zastanowić się nad tym, czego się nauczyłem i jak mogę zastosować tę wiedzę w przyszłości. Jestem człowiekiem i mam prawo do popełniania błędów, a moja wartość nie zależy od perfekcji."
        }
        response_long = self.client.post('/api/v1/tools/innercriticreframer/', data_long)
        self.assertEqual(response_long.status_code, status.HTTP_201_CREATED)

        experience.refresh_from_db()
        
        # Oczekiwania: 20 (z pierwszej akcji) + 20 (baza za drugą) + 10 (bonus za drugą) = 50
        self.assertEqual(experience.total_xp, 50)

        print(f"\nTest przyznawania XP dla Inner Critic Reframer zakończony sukcesem! Końcowe XP: {experience.total_xp}")

    def test_xp_awarded_for_positive_perspective_entry(self):
        """Test: Punkty XP są przyznawane po utworzeniu wpisu w Sztuce Optymizmu."""
        # Pierwszy wpis - sprawdzenie podstawowych punktów (15 XP)
        data_first = {
            "challenge_description": "Trudny dzień w pracy",
            "reframed_perspective": "Mimo trudności, nauczyłem się czegoś nowego",
            "optimism_level": 6
        }
        response_first = self.client.post('/api/v1/tools/positiveperspective/', data_first)
        self.assertEqual(response_first.status_code, status.HTTP_201_CREATED)

        experience = UserExperience.objects.get(user=self.user)
        self.assertEqual(experience.total_xp, 15)  # 15 punktów bazowych za wpis

        # Drugi wpis z długim przepisaniem perspektywy (ponad 150 znaków) - powinien dać bonus
        data_second = {
            "challenge_description": "Konflikt z przyjacielem",
            "reframed_perspective": "Ten konflikt może być okazją do pogłębienia naszej relacji poprzez szczerą rozmowę i wzajemne zrozumienie. Choć teraz jest trudno, może to prowadzić do silniejszej więzi i lepszego zrozumienia się nawzajem. Każdy konflikt niesie w sobie potencjał rozwoju.",
            "positive_aspects": "Mogę nauczyć się lepiej komunikować swoje potrzeby i być bardziej asertywny",
            "optimism_level": 7
        }
        response_second = self.client.post('/api/v1/tools/positiveperspective/', data_second)
        self.assertEqual(response_second.status_code, status.HTTP_201_CREATED)

        experience.refresh_from_db()
        
        # Oczekiwania: 15 (z pierwszej akcji) + 15 (baza za drugą) + 5 (bonus za długie reframed_perspective) = 35
        expected_xp = 35  # Z bonusem za długie przepisanie
        self.assertEqual(experience.total_xp, expected_xp)

        print(f"\nTest przyznawania XP dla Positive Perspective zakończony sukcesem! Końcowe XP: {experience.total_xp}")

    def test_xp_awarded_for_relaxation_exercise(self):
        """Test: Sprawdza czy API dla ćwiczeń relaksacyjnych działa poprawnie."""
        from tools.models import RelaxationTechnique
        
        technique = RelaxationTechnique.objects.create(
            name="Głębokie oddychanie",
            description="Proste ćwiczenie oddechowe",
            instructions="Oddychaj głęboko przez 5 minut",
            duration_minutes=5,
            category="breathing",
            difficulty_level=1
        )

        data = {
            "technique": technique.id,
            "stress_before": 8,
            "stress_after": 4,
            "notes": "Czułem się znacznie lepiej po ćwiczeniu"
        }
        response = self.client.post('/api/v1/tools/relaxationexercisehistory/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        try:
            experience = UserExperience.objects.get(user=self.user)
            current_xp = experience.total_xp
        except UserExperience.DoesNotExist:
            current_xp = 0
        
        # Jeśli nie ma systemu XP dla tego narzędzia, powinno być 0
        self.assertEqual(current_xp, 0)

        print(f"\nTest API dla Relaxation Exercise zakończony sukcesem! XP: {current_xp}")

    def test_combined_tools_xp_accumulation(self):
        """Test: Sprawdza kumulację XP z różnych narzędzi."""
        # Stress Journal - 10 XP
        stress_data = {
            "situation_description": "Stresowa sytuacja",
            "stress_level": "MEDIUM",
            "coping_strategy": "Medytacja",
            "strategy_effectiveness": 7
        }
        self.client.post('/api/v1/tools/stressjournal/', stress_data)

        # Confidence Builder - 15 XP
        confidence_data = {
            "success_title": "Małe zwycięstwo",
            "success_description": "Udało mi się dziś",
            "strengths_identified": "Wytrwałość",
            "confidence_boost": 6
        }
        self.client.post('/api/v1/tools/confidencebuilder/', confidence_data)

        # Inner Critic Reframer - 20 XP
        critic_data = {
            "critic_statement": "Jestem nieudacznikiem",
            "user_reframed_narrative": "Uczę się i rozwijam"
        }
        self.client.post('/api/v1/tools/innercriticreframer/', critic_data)

        # Positive Perspective - 15 XP (bez bonusu - krótkie przepisanie)
        perspective_data = {
            "challenge_description": "Trudny egzamin",
            "reframed_perspective": "Okazja do nauki",
            "optimism_level": 7
        }
        self.client.post('/api/v1/tools/positiveperspective/', perspective_data)

        experience = UserExperience.objects.get(user=self.user)
        
        # Łączne oczekiwane XP: 10 + 15 + 20 + 15 = 60
        expected_total = 60
        self.assertEqual(experience.total_xp, expected_total)

        print(f"\nTest kumulacji XP z różnych narzędzi zakończony sukcesem! Łączne XP: {experience.total_xp}")

    def test_narrative_journey_progression(self):
        """Test: Sprawdza pełen cykl systemu narracji - od przypisania do wariantu po postęp w fabule."""
        print("\n=== TEST SYSTEMU NARRACJI ===")
        
        # Krok 1: Stworzenie wariantu narracyjnego
        narrative_variant = GamificationVariant.objects.create(
            variant_type=VariantType.NARRATIVE_JOURNEY,
            display_name="Narracyjna Podróż",
            description="Wariant z fabułą i rozdziałami",
            config={"theme": "personal_growth"}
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
            email="narrative_test@example.com",
            username="narrativeuser",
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
            variant=self.gamification_variant  # Istniejący wariant z setUp (POINTS_AND_LEVELS)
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
        
        # Test 2: Stworzenie wariantu narracyjnego dla testów
        narrative_variant = GamificationVariant.objects.create(
            variant_type=VariantType.NARRATIVE_JOURNEY,
            display_name="Test Narracyjny",
            description="Wariant testowy dla narracji",
            config={}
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
        print("Użytkownik bez przypisanego wariantu nie ma postępu narracji")
        
        print("=== KONIEC TESTÓW EDGE CASES ===\n")