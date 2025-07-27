from django.contrib import admin
from .models import UserActivity, ResearchMetrics

@admin.register(UserActivity)
class UserActivityAdmin(admin.ModelAdmin):
    list_display = ('user', 'activity_type', 'created_at', 'path', 'variant')
    list_filter = ('activity_type', 'variant', 'path', 'created_at')
    search_fields = ('user__email',)

@admin.register(ResearchMetrics)
class ResearchMetricsAdmin(admin.ModelAdmin):
    list_display = ('user', 'period_end', 'days_active', 'total_entries', 'path', 'variant')
    list_filter = ('variant', 'path', 'period_end')
    search_fields = ('user__email',)