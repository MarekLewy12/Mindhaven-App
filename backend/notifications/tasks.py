from celery import shared_task
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.conf import settings
from django.contrib.auth import get_user_model
import logging

logger = logging.getLogger(__name__)
User = get_user_model()

@shared_task(bind=True, autoretry_for=(Exception,), retry_backoff=True, max_retries=3)
def send_password_reset_email_task(self, user_id, uid, token):
    """
    Asynchroniczne zadanie Celery do wysyłki e-maila z linkiem do resetowania hasła.
    """
    try:
        user = User.objects.get(pk=user_id)
    except User.DoesNotExist:
        logger.warning(f"Próba wysyłki e-maila resetującego hasło dla nieistniejącego użytkownika (ID: {user_id}).")
        return "Użytkownik nie istnieje."

    # Budowanie linku do resetowania hasła na frontendzie
    reset_link = f"{settings.FRONTEND_URL}/reset-password/{uid}/{token}/"

    context = {
        'username': user.username,
        'reset_link': reset_link,
    }

    # Renderowanie szablonów e-mail (tekstowego i HTML)
    try:
        subject = render_to_string('emails/password_reset_subject.txt', context).strip()
        html_message = render_to_string('emails/password_reset_email.html', context)
        plain_message = render_to_string('emails/password_reset_email.txt', context)
    except Exception as e:
        logger.error(f"Błąd podczas renderowania szablonu e-mail dla {user.email}: {e}")
        raise self.retry(exc=e)

    # Wysłanie e-maila
    send_mail(
        subject,
        plain_message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        html_message=html_message,
        fail_silently=False
    )
    
    logger.info(f"E-mail resetujący hasło został pomyślnie wysłany do {user.email}.")
    return f"E-mail resetujący hasło wysłany do {user.email}"