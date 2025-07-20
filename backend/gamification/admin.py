from django.contrib import admin
from .models import ExperienceLevel, UserExperience

@admin.register(ExperienceLevel)
class ExperienceLevelAdmin(admin.ModelAdmin):
    list_display = ('level_number', 'name', 'required_xp', 'created_at', 'icon_url')
    search_fields = ('name',)
    ordering = ('level_number',)


@admin.register(UserExperience)
class UserExperienceAdmin(admin.ModelAdmin):
    list_display = ('user', 'total_xp', 'current_level', 'xp_to_next_level', 'last_xp_gained', 'updated_at')
    search_fields = ('user__email',)
    list_filter = ('current_level',)
    ordering = ('user',)
