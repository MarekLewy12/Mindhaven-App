from django.contrib import admin
from .models import (
    ExperienceLevel, UserExperience,
    AchievementBadge, UserBadge,
    StoryChapter, UserStoryProgress
)
from onboarding.models import Path, GamificationVariant, UserPathSelection, GamificationUserAssignment


# SYSTEM PUNKTÓW I POZIOMÓW (POINTS_AND_LEVELS)
@admin.register(ExperienceLevel)
class ExperienceLevelAdmin(admin.ModelAdmin):
    list_display = ('level_number', 'name', 'required_xp', 'created_at', 'icon_url')
    search_fields = ('name', 'description')
    list_filter = ('created_at',)
    ordering = ('level_number',)
    readonly_fields = ('created_at',)


@admin.register(UserExperience)
class UserExperienceAdmin(admin.ModelAdmin):
    list_display = ('user', 'total_xp', 'current_level', 'xp_to_next_level', 'last_xp_gained', 'updated_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name')
    list_filter = ('current_level', 'updated_at')
    ordering = ('-total_xp',)
    readonly_fields = ('updated_at',)


# SYSTEM ODZNAK I OSIĄGNIĘĆ (BADGES_AND_ACHIEVEMENTS)
@admin.register(AchievementBadge)
class AchievementBadgeAdmin(admin.ModelAdmin):
    list_display = ('display_name', 'rarity', 'created_at', 'icon_url')
    search_fields = ('display_name', 'description')
    list_filter = ('rarity', 'created_at')
    ordering = ('rarity', 'display_name')
    readonly_fields = ('created_at',)
    
    def get_queryset(self, request):
        # Pokaż najpierw najrzadsze odznaki
        return super().get_queryset(request).order_by('-rarity', 'display_name')


@admin.register(UserBadge)
class UserBadgeAdmin(admin.ModelAdmin):
    list_display = ('user', 'badge', 'badge_rarity', 'earned_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name', 'badge__display_name')
    list_filter = ('badge__rarity', 'earned_at', 'badge')
    ordering = ('-earned_at',)
    readonly_fields = ('earned_at',)
    
    def badge_rarity(self, obj):
        return obj.badge.get_rarity_display()
    badge_rarity.short_description = 'Rzadkość odznaki'

# SYSTEM NARRACYJNY (NARRATIVE_JOURNEY)
@admin.register(StoryChapter)
class StoryChapterAdmin(admin.ModelAdmin):
    list_display = ('chapter_number', 'title', 'unlock_criteria_preview')
    search_fields = ('title', 'description')
    ordering = ('chapter_number',)
    
    def unlock_criteria_preview(self, obj):
        if obj.unlock_criteria:
            criteria_str = str(obj.unlock_criteria)
            return criteria_str[:50] + "..." if len(criteria_str) > 50 else criteria_str
        return "Brak warunków"
    unlock_criteria_preview.short_description = 'Warunki odblokowania'


@admin.register(UserStoryProgress)
class UserStoryProgressAdmin(admin.ModelAdmin):
    list_display = ('user', 'current_chapter', 'chapter_number', 'updated_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name')
    list_filter = ('current_chapter', 'updated_at')
    ordering = ('user',)
    readonly_fields = ('updated_at',)
    
    def chapter_number(self, obj):
        return obj.current_chapter.chapter_number
    chapter_number.short_description = 'Nr rozdziału'


# MODELE ONBOARDING
@admin.register(Path)
class PathAdmin(admin.ModelAdmin):
    list_display = ('code_name', 'display_name')
    search_fields = ('code_name', 'display_name', 'description')
    ordering = ('code_name',)


@admin.register(GamificationVariant)
class GamificationVariantAdmin(admin.ModelAdmin):
    list_display = ('variant_type', 'display_name', 'is_active')
    search_fields = ('display_name', 'description')
    list_filter = ('variant_type', 'is_active')
    ordering = ('variant_type',)


@admin.register(UserPathSelection)
class UserPathSelectionAdmin(admin.ModelAdmin):
    list_display = ('user', 'path', 'completed_onboarding', 'selected_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name')
    list_filter = ('path', 'completed_onboarding', 'selected_at')
    ordering = ('-selected_at',)
    readonly_fields = ('selected_at',)


@admin.register(GamificationUserAssignment)
class GamificationUserAssignmentAdmin(admin.ModelAdmin):
    list_display = ('user', 'variant', 'variant_type', 'assigned_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name')
    list_filter = ('variant', 'assigned_at')
    ordering = ('-assigned_at',)
    readonly_fields = ('assigned_at',)
    
    def variant_type(self, obj):
        return obj.variant.get_variant_type_display()
    variant_type.short_description = 'Typ wariantu'

