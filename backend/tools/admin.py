from django.contrib import admin
from .models import RelaxationTechnique, RelaxationExerciseHistory

@admin.register(RelaxationTechnique)
class RelaxationTechniqueAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'difficulty_level', 'duration_minutes')
    search_fields = ('name', 'category')
    list_filter = ('category', 'difficulty_level')

@admin.register(RelaxationExerciseHistory)
class RelaxationExerciseHistoryAdmin(admin.ModelAdmin):
    list_display = ('user', 'technique', 'stress_before', 'stress_after', 'completed_at', 'ai_enabled', 'ai_mode')
    search_fields = ('user__email', 'technique__name')
    list_filter = ('ai_enabled', 'ai_mode')
    readonly_fields = ('completed_at',)
