from django.contrib import admin
from .models import Notification

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    """
    Konfiguracja panelu admina dla modelu Notification.
    Umożliwia łatwe przeglądanie, filtrowanie i wyszukiwanie powiadomień.
    """
    list_display = (
        'user', 
        'notification_type', 
        'short_message',
        'is_read', 
        'created_at'
    )
    
    list_filter = (
        'is_read', 
        'notification_type', 
        'created_at'
    )

    search_fields = (
        'user__email',
        'user__username',
        'message'
    )
    date_hierarchy = 'created_at'
    
    readonly_fields = (
        'user',
        'notification_type',
        'message',
        'created_at'
    )
    
    list_per_page = 50

    def short_message(self, obj):
        """Skraca treść wiadomości do 70 znaków na liście."""
        if len(obj.message) > 70:
            return obj.message[:70] + '...'
        return obj.message
    
    short_message.short_description = 'Treść Powiadomienia'