from django.apps import apps

def get_user_path_code(user):
    """Pobiera kod ścieżki dla danego użytkownika lub zwraca 'UNKNOWN_PATH'."""
    try:
        UserPathSelection = apps.get_model('onboarding', 'UserPathSelection')
        selection = UserPathSelection.objects.select_related('path').get(user=user)
        return selection.path.code_name
    except Exception:
        return 'UNKNOWN_PATH'