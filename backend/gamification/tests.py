from django.test import TestCase
from django.contrib.auth import get_user_model
from .models import AchievementBadge, UserBadge, BadgeRarity
from .services import check_and_award_badges
from tools.models import StressJournal, ConfidenceBuilder, InnerCriticReframer, PositivePerspective, RelaxationExerciseHistory, RelaxationTechnique

User = get_user_model()


class CheckAndAwardBadgesTestCase(TestCase):
    def setUp(self):
        """Przygotowanie danych testowych przed każdym testem"""
        # Utworzenie użytkowników testowych
        self.user1 = User.objects.create_user(
            email="test1@example.com",
            username="testuser1",
            password="testpass123"
        )
        self.user2 = User.objects.create_user(
            email="test2@example.com",
            username="testuser2", 
            password="testpass123"
        )
        
        # Utworzenie odznak testowych z różnymi kryteriami
        self.stress_badge_5 = AchievementBadge.objects.create(
            code_name="STRESS_JOURNAL_5",
            display_name="Początkujący Dziennikarz Stresu",
            description="Stwórz 5 wpisów w dzienniku stresu",
            rarity=BadgeRarity.COMMON,
            criteria={"tool": "StressJournal", "type": "count", "threshold": 5}
        )
        
        self.stress_badge_10 = AchievementBadge.objects.create(
            code_name="STRESS_JOURNAL_10",
            display_name="Doświadczony Dziennikarz Stresu",
            description="Stwórz 10 wpisów w dzienniku stresu",
            rarity=BadgeRarity.UNCOMMON,
            criteria={"tool": "StressJournal", "type": "count", "threshold": 10}
        )
        
        self.confidence_badge_3 = AchievementBadge.objects.create(
            code_name="CONFIDENCE_BUILDER_3",
            display_name="Budowniczy Pewności Siebie",
            description="Ukończ 3 ćwiczenia budowania pewności siebie",
            rarity=BadgeRarity.COMMON,
            criteria={"tool": "ConfidenceBuilder", "type": "count", "threshold": 3}
        )
        
        self.critic_badge_7 = AchievementBadge.objects.create(
            code_name="CRITIC_REFRAMER_7",
            display_name="Reformator Wewnętrznego Krytyka",
            description="Przeprogramuj wewnętrznego krytyka 7 razy",
            rarity=BadgeRarity.RARE,
            criteria={"tool": "InnerCriticReframer", "type": "count", "threshold": 7}
        )

    def test_no_badges_before_meeting_criteria(self):
        """Test: Użytkownik nie ma odznak przed spełnieniem warunków"""
        # Sprawdzenie, że użytkownik nie ma żadnych odznak na początku
        self.assertEqual(UserBadge.objects.filter(user=self.user1).count(), 0)
        
        # Uruchomienie sprawdzania odznak bez żadnych działań użytkownika
        awarded = check_and_award_badges(self.user1)
        
        # Sprawdzenie, że żadne odznaki nie zostały przyznane
        self.assertEqual(len(awarded), 0)
        self.assertEqual(UserBadge.objects.filter(user=self.user1).count(), 0)

    def test_badge_awarded_after_meeting_criteria(self):
        """Test: Odznaka jest przyznawana po spełnieniu warunków"""
        # Utworzenie 5 wpisów w dzienniku stresu dla user1
        for i in range(5):
            StressJournal.objects.create(
                user=self.user1,
                situation_description=f"Stresująca sytuacja {i+1}",
                stress_level="MEDIUM",
                coping_strategy="Głębokie oddychanie",
                strategy_effectiveness=7
            )
        
        # Sprawdzenie odznak
        awarded = check_and_award_badges(self.user1)
        
        # Sprawdzenie, że przyznano odznakę za 5 wpisów
        self.assertEqual(len(awarded), 1)
        self.assertEqual(awarded[0].badge, self.stress_badge_5)
        self.assertEqual(UserBadge.objects.filter(user=self.user1).count(), 1)

    def test_badge_not_awarded_twice(self):
        """Test: Odznaka nie jest przyznawana drugi raz"""
        # Utworzenie 7 wpisów w dzienniku stresu
        for i in range(7):
            StressJournal.objects.create(
                user=self.user1,
                situation_description=f"Stresująca sytuacja {i+1}",
                stress_level="HIGH",
                coping_strategy="Medytacja",
                strategy_effectiveness=8
            )
        
        # Pierwsze sprawdzenie - powinno przyznać odznakę za 5 wpisów
        awarded1 = check_and_award_badges(self.user1)
        self.assertEqual(len(awarded1), 1)
        self.assertEqual(awarded1[0].badge, self.stress_badge_5)
        
        # Drugie sprawdzenie - nie powinno przyznać ponownie tej samej odznaki
        awarded2 = check_and_award_badges(self.user1)
        self.assertEqual(len(awarded2), 0)
        
        # Sprawdzenie, że użytkownik ma nadal tylko jedną odznakę
        user_badges = UserBadge.objects.filter(user=self.user1, badge=self.stress_badge_5)
        self.assertEqual(user_badges.count(), 1)

    def test_badges_work_separately_for_different_tools(self):
        """Test: Odznaki działają osobno dla różnych narzędzi"""
        # Utworzenie 3 wpisów w dzienniku stresu
        for i in range(3):
            StressJournal.objects.create(
                user=self.user1,
                situation_description=f"Sytuacja {i+1}",
                stress_level="LOW",
                coping_strategy="Pozytywne myślenie",
                strategy_effectiveness=6
            )
        
        # Utworzenie 3 ćwiczeń budowania pewności siebie
        for i in range(3):
            ConfidenceBuilder.objects.create(
                user=self.user1,
                success_title=f"Sukces {i+1}",
                success_description="Opis sukcesu",
                strengths_identified="Moje mocne strony",
                confidence_boost=7
            )
        
        # Sprawdzenie odznak
        awarded = check_and_award_badges(self.user1)
        
        # Powinno przyznać tylko odznakę za ConfidenceBuilder (3 wpisy)
        # ale nie za StressJournal (tylko 3 wpisy, a próg to 5)
        self.assertEqual(len(awarded), 1)
        self.assertEqual(awarded[0].badge, self.confidence_badge_3)

    def test_badges_work_separately_for_different_users(self):
        """Test: Odznaki działają osobno dla różnych użytkowników"""
        # Utworzenie 5 wpisów w dzienniku stresu przez User1
        for i in range(5):
            StressJournal.objects.create(
                user=self.user1,
                situation_description=f"Sytuacja user1 {i+1}",
                stress_level="MEDIUM",
                coping_strategy="Relaksacja",
                strategy_effectiveness=7
            )
        
        # Utworzenie tylko 3 wpisów w dzienniku stresu przez User2
        for i in range(3):
            StressJournal.objects.create(
                user=self.user2,
                situation_description=f"Sytuacja user2 {i+1}",
                stress_level="LOW",
                coping_strategy="Sport",
                strategy_effectiveness=8
            )
        
        # Sprawdzenie odznak dla user1
        awarded1 = check_and_award_badges(self.user1)
        self.assertEqual(len(awarded1), 1)
        self.assertEqual(awarded1[0].badge, self.stress_badge_5)
        
        # Sprawdzenie odznak dla user2
        awarded2 = check_and_award_badges(self.user2)
        self.assertEqual(len(awarded2), 0)  # Nie ma 5 wpisów
        
        # Sprawdzenie, że tylko user1 ma odznakę
        self.assertEqual(UserBadge.objects.filter(user=self.user1).count(), 1)
        self.assertEqual(UserBadge.objects.filter(user=self.user2).count(), 0)

    def test_multiple_badges_different_thresholds(self):
        """Test: Można zdobyć wiele odznak przy różnych progach"""
        # Utworzenie 10 wpisów w dzienniku stresu
        for i in range(10):
            StressJournal.objects.create(
                user=self.user1,
                situation_description=f"Sytuacja {i+1}",
                stress_level="HIGH",
                coping_strategy="Oddychanie",
                strategy_effectiveness=6
            )
        
        # Sprawdzenie odznak
        awarded = check_and_award_badges(self.user1)
        
        # Powinno przyznać obie odznaki: za 5 i za 10 wpisów
        self.assertEqual(len(awarded), 2)
        awarded_badges = [badge.badge for badge in awarded]
        self.assertIn(self.stress_badge_5, awarded_badges)
        self.assertIn(self.stress_badge_10, awarded_badges)

    def test_new_badge_works_without_code_changes(self):
        """Test: Można dodać nową odznakę i logika dalej działa bez zmian w kodzie"""
        # Dodanie nowej odznaki do istniejącego systemu
        new_relaxation_badge = AchievementBadge.objects.create(
            code_name="RELAXATION_MASTER",
            display_name="Mistrz Relaksacji",
            description="Ukończ 4 ćwiczenia relaksacyjne",
            rarity=BadgeRarity.EPIC,
            criteria={
                "tool": "RelaxationExerciseHistory",
                "type": "count",
                "threshold": 4
            }
        )
        
        # Utworzenie techniki relaksacyjnej
        technique = RelaxationTechnique.objects.create(
            name="Głębokie oddychanie",
            description="Technika relaksacyjna",
            instructions="Oddychaj głęboko",
            duration_minutes=10,
            category="oddychanie",
            difficulty_level=1
        )
        
        # Utworzenie 4 ćwiczeń relaksacyjnych
        for i in range(4):
            RelaxationExerciseHistory.objects.create(
                user=self.user1,
                technique=technique,
                stress_before=8,
                stress_after=3
            )
        
        # Sprawdzenie odznak
        awarded = check_and_award_badges(self.user1)
        
        # Nowa odznaka powinna zostać przyznana
        self.assertEqual(len(awarded), 1)
        self.assertEqual(awarded[0].badge, new_relaxation_badge)

    def test_edge_case_exactly_threshold(self):
        """Test: Odznaka jest przyznawana dokładnie przy progu"""
        # Utworzenie dokładnie 7 wpisów dla InnerCriticReframer
        for i in range(7):
            InnerCriticReframer.objects.create(
                user=self.user1,
                critic_statement=f"Negatywna myśl {i+1}",
                user_reframed_narrative="Przeprogramowana myśl"
            )
        
        # Sprawdzenie odznak
        awarded = check_and_award_badges(self.user1)
        
        # Powinna zostać przyznana odznaka za 7 wpisów
        self.assertEqual(len(awarded), 1)
        self.assertEqual(awarded[0].badge, self.critic_badge_7)

    def test_badge_with_invalid_criteria(self):
        """Test: Odznaka z nieprawidłowymi kryteriami nie powoduje błędów"""
        # Utworzenie odznaki z nieprawidłowymi kryteriami
        invalid_badge = AchievementBadge.objects.create(
            code_name="INVALID_BADGE",
            display_name="Nieprawidłowa Odznaka",
            description="Odznaka z błędnymi kryteriami",
            rarity=BadgeRarity.COMMON,
            criteria={
                "tool": "NonExistentTool",
                "type": "count",
                "threshold": 1
            }
        )
        
        # Utworzenie wpisu w dzienniku stresu
        StressJournal.objects.create(
            user=self.user1,
            situation_description="Test",
            stress_level="LOW",
            coping_strategy="Test",
            strategy_effectiveness=5
        )
        
        # Sprawdzenie odznak nie powinno powodować błędu
        awarded = check_and_award_badges(self.user1)
        
        # Nieprawidłowa odznaka nie powinna zostać przyznana
        user_badges = UserBadge.objects.filter(user=self.user1, badge=invalid_badge)
        self.assertEqual(user_badges.count(), 0)
