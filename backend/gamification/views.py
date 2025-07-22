from rest_framework import viewsets, permissions
from .models import AchievementBadge, ExperienceLevel, UserBadge, UserExperience, UserStoryProgress, StoryChapter
from .serializers import ExperienceLevelSerializer, UserExperienceSerializer, AddExperienceSerializer, AchievementBadgeSerializer, UserBadgeSerializer, UserStoryProgressSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import RetrieveAPIView
from .services import add_experience, check_and_award_badges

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
    queryset = AchievementBadge.objects.all().order_by('id')
    serializer_class = AchievementBadgeSerializer
    permission_classes = [permissions.AllowAny]

class UserBadgeViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = UserBadgeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserBadge.objects.filter(user=self.request.user).select_related('badge').order_by('-earned_at')

class NarrativeStatusView(RetrieveAPIView):
    serializer_class = UserStoryProgressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        first_chapter = StoryChapter.objects.order_by('chapter_number').first()

        obj, created = UserStoryProgress.objects.get_or_create(
            user=self.request.user,
            defaults={
                'current_chapter': first_chapter,
            }
        )

        return obj