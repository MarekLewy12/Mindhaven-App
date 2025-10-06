from rest_framework import viewsets, permissions
from .models import AchievementBadge, ExperienceLevel, UserBadge, UserExperience, UserStoryProgress, StoryChapter
from .serializers import ExperienceLevelSerializer, UserExperienceSerializer, AddExperienceSerializer, AchievementBadgeSerializer, UserBadgeSerializer, UserStoryProgressSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import RetrieveAPIView
from .services import add_experience, check_and_award_badges
from onboarding.models import UserPathSelection
from django.db.models import Q

class ExperienceLevelViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ExperienceLevel.objects.all().order_by('level_number')
    serializer_class = ExperienceLevelSerializer
    permission_classes = [permissions.AllowAny]

class UserExperienceViewSet(viewsets.ModelViewSet):
    serializer_class = UserExperienceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserExperience.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
        # Sprawdź i przyznaj odznaki po utworzeniu doświadczenia użytkownika
        check_and_award_badges(self.request.user)

class AddExperienceView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = AddExperienceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        xp = serializer.validated_data['xp']
        user_experience = add_experience(request.user, xp)
        if user_experience:
            return Response(UserExperienceSerializer(user_experience).data, status=200)
        return Response({"detail": "Invalid experience points."}, status=400)

class AchievementBadgeViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AchievementBadgeSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        user = self.request.user

        try:
            user_path_selection = UserPathSelection.objects.get(user=user)
            user_path = user_path_selection.path
        except UserPathSelection.DoesNotExist:
            return AchievementBadge.objects.filter(path__isnull=True).order_by('id')
        
        query = Q(path=user_path) | Q(path__isnull=True)
        return AchievementBadge.objects.filter(query).order_by('id')

class UserBadgeViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = UserBadgeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserBadge.objects.filter(user=self.request.user).select_related('badge').order_by('-earned_at')

class NarrativeStatusView(RetrieveAPIView):
    """
    Zwraca aktualny postęp w narracji dla zalogowanego użytkownika.
    Jeśli postęp nie istnieje, tworzy go, przypisując pierwszy rozdział.
    """
    serializer_class = UserStoryProgressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        user = self.request.user
        
        # Pobierz ścieżkę użytkownika, jest niezbędna do znalezienia pierwszego rozdziału
        try:
            user_path = user.path_selection.path
        except UserPathSelection.DoesNotExist:
            # To nie powinno się zdarzyć dla użytkownika w tym wariancie, ale zabezpieczamy
            return None

        # Znajdź pierwszy rozdział dla ścieżki użytkownika
        first_chapter_for_path = StoryChapter.objects.filter(path=user_path).order_by('chapter_number').first()
        
        if not first_chapter_for_path:
            # Jeśli dla danej ścieżki nie ma zdefiniowanych żadnych rozdziałów
            return None

        # Pobierz lub stwórz obiekt postępu dla użytkownika
        progress, created = UserStoryProgress.objects.get_or_create(
            user=user,
            defaults={'current_chapter': first_chapter_for_path}
        )
        return progress
