from django.contrib import admin

from .models import AIMemoryFragment, PathChatSession


@admin.register(PathChatSession)
class PathChatSessionAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'user',
        'path_code',
        'status',
        'created_at',
        'last_updated_at',
        'distillation_requested_at',
    )
    list_filter = ('status', 'path_code')
    search_fields = ('id', 'user__email', 'user__username', 'path_code')
    ordering = ('-created_at',)


@admin.register(AIMemoryFragment)
class AIMemoryFragmentAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'user',
        'path_code',
        'memory_type',
        'importance',
        'is_pinned',
        'created_at',
    )
    list_filter = ('memory_type', 'is_pinned', 'path_code')
    search_fields = ('id', 'user__email', 'user__username', 'summary')
    ordering = ('-is_pinned', '-importance', '-created_at')
