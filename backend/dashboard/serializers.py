from rest_framework import serializers
from users.models import UserProfile
from onboarding.models import UserPathSelection, VariantType
from gamification.models import UserExperience, UserBadge, UserStoryProgress, ExperienceLevel
from analytics.models import UserActivity

class SimpleActivitySerializer(serializers.ModelSerializer):
    """Prosty serializer do wyświetlania ostatnich aktywności."""
    class Meta:
        model = UserActivity
        fields = ['activity_type', 'xp_earned', 'created_at']

# --- Główny serializer dashboardu ---
class DashboardSerializer(serializers.Serializer):
    """
    Agreguje wszystkie dane potrzebne do wyświetlenia spersonalizowanego dashboardu.
    """
    user = serializers.SerializerMethodField()
    gamification = serializers.SerializerMethodField()
    stats = serializers.SerializerMethodField()
    tools = serializers.SerializerMethodField()
    recent_activities = serializers.SerializerMethodField()

    def get_user(self, obj):
        profile = obj.get('profile')
        path_selection = obj.get('path_selection')
        if not profile:
            return None

        avatar_url = profile.avatar_url
        request = self.context.get("request")
        
        if request and avatar_url and avatar_url.startswith('/'):
            avatar_url = request.build_absolute_uri(avatar_url)

        return {
            "display_name": profile.display_name,
            "avatar_url": avatar_url,
            "path_code_name": path_selection.path.code_name if path_selection else None,
            "path_name": path_selection.path.display_name if path_selection else None
        }

    def get_gamification(self, obj):
        assignment = obj.get('assignment')
        if not assignment:
            return None

        variant_type = assignment.variant.variant_type
        data = {"variant_type": variant_type}

        if variant_type == VariantType.POINTS_AND_LEVELS:
            exp = obj.get('experience')
            if exp:
                # poszukiwanie następnego poziomu w bazie danych
                next_level = ExperienceLevel.objects.filter(
                    level_number=exp.current_level.level_number + 1
                ).order_by('level_number').first()

                data.update({
                    "level_name": exp.current_level.name,
                    "current_level": exp.current_level.level_number,
                    "xp_current": exp.total_xp,
                    # Próg XP dla obecnego poziomu (jego start)
                    "xp_for_current_level": exp.current_level.required_xp,
                    # Próg XP dla następnego poziomu (jego koniec/cel)
                    "xp_for_next_level": next_level.required_xp if next_level else exp.total_xp,
                })
                
        elif variant_type == VariantType.BADGES_AND_ACHIEVEMENTS:
            badges = UserBadge.objects.filter(user=obj['user']).order_by('-earned_at')[:5]
            data['recent_badges'] = [{'name': b.badge.display_name, 'icon_url': b.badge.icon_url} for b in badges]
        
        elif variant_type == VariantType.NARRATIVE_JOURNEY:
            progress = obj.get('story_progress')
            if progress:
                data.update({
                    "chapter_number": progress.current_chapter.chapter_number,
                    "chapter_title": progress.current_chapter.title,
                })
        return data

    def get_stats(self, obj):
        # Pobiera szybkie statystyki
        return {
            "daily_streak": 0, # TODO: Implementacja logiki streak
            "completed_exercises": 0, # TODO: Implementacja licznika
            "badges_earned": UserBadge.objects.filter(user=obj['user']).count()
        }


    def get_tools(self, obj):
        # Zwraca narzędzia przypisane do ścieżki
        path_selection = obj.get('path_selection')
        if not path_selection:
            return []

        path_code = path_selection.path.code_name

        if path_code == 'OAZA_SPOKOJU':
            return [
                {"name": "Navigator Spokoju (AI)", "url": "/tools/navigator-spokoju"},
                {"name": "Transformator Zmartwień", "url": "/tools/worry-transformer"}
            ]
        elif path_code == 'PEWNY_KROK':
            return [
                {"name": "Konstruktor Pewności", "url": "/tools/confidence-builder"},
                {"name": "Rozbrajacz Krytyka", "url": "/tools/inner-critic-reframer"}
            ]
        elif path_code == 'SZTUKA_OPTYMIZMU':
            return [
                {"name": "Pozytywna Perspektywa", "url": "/tools/positive-perspective"},
                {"name": "Dziennik Dobrych Chwil", "url": "/tools/good-moments-journal"}
            ]
        
        return []

    def get_recent_activities(self, obj):
        # Pobiera 5 ostatnich aktywności użytkownika
        activities = UserActivity.objects.filter(user=obj['user'])[:5]
        return SimpleActivitySerializer(activities, many=True).data
