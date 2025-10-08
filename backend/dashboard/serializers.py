from rest_framework import serializers
from users.models import UserProfile
from onboarding.models import UserPathSelection, VariantType
from gamification.models import UserExperience, UserBadge, UserStoryProgress, ExperienceLevel
from analytics.models import UserActivity, ActivityType
from tools.models import AIJournalEntry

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

        request = self.context.get("request")

        def abs_url(u):
            if not u or not request: 
                return u
            return request.build_absolute_uri(u) if u.startswith('/') else u

        variant_type = assignment.variant.variant_type
        data = {"variant_type": variant_type}

        if variant_type == VariantType.POINTS_AND_LEVELS:
            exp = obj.get('experience')
            if exp:
                next_level = ExperienceLevel.objects.filter(
                    level_number=exp.current_level.level_number + 1
                ).order_by('level_number').first()

                xp_for_current_level = exp.current_level.required_xp
                xp_for_next_level = next_level.required_xp if next_level else None
                xp_needed = exp.xp_to_next_level if next_level else 0

                data.update({
                    "level_name": exp.current_level.name,
                    "current_level": exp.current_level.level_number,
                    "xp_current": exp.total_xp,
                    "total_xp": exp.total_xp,
                    "xp_for_current_level": xp_for_current_level,
                    "xp_for_next_level": xp_for_next_level,
                    "xp_needed": xp_needed,
                })

                if xp_for_next_level is not None and xp_for_next_level > xp_for_current_level:
                    xp_range = xp_for_next_level - xp_for_current_level
                    xp_progress = exp.total_xp - xp_for_current_level
                    percent = max(0, min(100, round((xp_progress / max(1, xp_range)) * 100)))
                else:
                    percent = 100

                data["progress_percent"] = percent

        elif variant_type == VariantType.BADGES_AND_ACHIEVEMENTS:
            badges = UserBadge.objects.filter(user=obj['user']).order_by('-earned_at')[:5]
            data['recent_badges'] = [
                {'name': b.badge.display_name, 'icon_url': b.badge.icon_url} for b in badges
            ]
            
            from gamification.models import AchievementBadge
            from onboarding.models import UserPathSelection
            from django.db.models import Q
            
            try:
                user_path_selection = UserPathSelection.objects.get(user=obj['user'])
                user_path = user_path_selection.path
                path_query = Q(path=user_path) | Q(path__isnull=True)
            except UserPathSelection.DoesNotExist:
                path_query = Q(path__isnull=True)
            
            total_available_badges = AchievementBadge.objects.filter(path_query).count()
            data['total_badges'] = total_available_badges

        elif variant_type == VariantType.NARRATIVE_JOURNEY:
            progress = obj.get('story_progress')
            if progress and progress.current_chapter:
                progress_payload = progress.progress_in_chapter or {}
                percent = progress_payload.get('percent')

                if percent is None:
                    steps_completed = progress_payload.get('steps_completed')
                    total_steps = progress_payload.get('total_steps')
                    if steps_completed is not None and total_steps:
                        percent = round((steps_completed / max(1, total_steps)) * 100)

                if percent is None:
                    percent = 0

                data["story_progress"] = {
                    "current_chapter": {
                        "chapter_number": progress.current_chapter.chapter_number,
                        "title": progress.current_chapter.title,
                    },
                    "progress_in_chapter": {
                        "percent": round(percent)
                    },
                }

            last_badges = UserBadge.objects.filter(user=obj['user']).order_by('-earned_at')[:3]
            data["recent_badges"] = [
                {'name': b.badge.display_name, 'icon_url': abs_url(b.badge.icon_url)} for b in last_badges
            ]

        return data


    def get_stats(self, obj):
        user = obj['user']

        daily_streak = obj.get('daily_streak')
        if daily_streak is None:
            last_dashboard_activity = obj.get('last_dashboard_activity')
            if last_dashboard_activity is None:
                last_dashboard_activity = UserActivity.objects.filter(
                    user=user,
                    activity_type=ActivityType.DASHBOARD_VISIT
                ).first()
            if last_dashboard_activity and isinstance(last_dashboard_activity.activity_data, dict):
                daily_streak = last_dashboard_activity.activity_data.get('streak', 0) or 0
            else:
                daily_streak = 0

        completed_exercises = obj.get('completed_exercises')
        if completed_exercises is None:
            completed_exercises = AIJournalEntry.objects.filter(user=user).count()

        badges_earned = obj.get('badges_earned')
        if badges_earned is None:
            badges_earned = UserBadge.objects.filter(user=user).count()

        return {
            "daily_streak": daily_streak,
            "completed_exercises": completed_exercises,
            "badges_earned": badges_earned,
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
                {"name": "Trener Pewności", "url": "/tools/trener-pewnosci"},
                {"name": "Skarbiec Dowodów", "url": "/tools/skarbiec-dowodow"}
            ]
        elif path_code == 'SZTUKA_OPTYMIZMU':
            return [
                {"name": "Kultywator Nadziei", "url": "/tools/kultywator-nadziei"},
                {"name": "Generator Perspektyw", "url": "/tools/generator-perspektyw"}
            ]
        
        return []

    def get_recent_activities(self, obj):
        # Pobiera 5 ostatnich aktywności użytkownika
        activities = (
            UserActivity.objects
            .filter(user=obj['user'])
            .exclude(activity_type=ActivityType.DASHBOARD_VISIT)
        )[:5]
        return SimpleActivitySerializer(activities, many=True).data
