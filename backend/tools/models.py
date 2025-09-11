from django.db import models
from users.models import CustomUser

class StressLevel(models.TextChoices):
    VERY_LOW = 'VERY_LOW', 'Bardzo niski'
    LOW = 'LOW', 'Niski'
    MEDIUM = 'MEDIUM', 'Średni'
    HIGH = 'HIGH', 'Wysoki'
    VERY_HIGH = 'VERY_HIGH', 'Bardzo wysoki'

class AIFeedback(models.TextChoices):
    HELPFUL = 'HELPFUL', 'Pomocne'
    NOT_HELPFUL = 'NOT_HELPFUL', 'Niepomocne'
    NO_FEEDBACK = 'NO_FEEDBACK', 'Brak oceny'
