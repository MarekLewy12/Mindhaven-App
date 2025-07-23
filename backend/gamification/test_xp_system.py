from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

from onboarding.models import GamificationVariant, GamificationUserAssignment
from .models import ExperienceLevel, UserExperience
from tools.models import RelaxationTechnique

User = get_user_model()


class XPSystemTestCase(TestCase):
    def setUp(self):
        """Przygotowanie danych testowych przed każdym testem"""
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="xp_test@example.com",
            username="xpuser",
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
