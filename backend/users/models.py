from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.conf import settings

class CustomUserManager(BaseUserManager):
    """Manager dla niestandardowego modelu użytkownika"""
    
    def create_user(self, email, username, password=None, **extra_fields):
        """Tworzy i zapisuje zwykłego użytkownika"""
        if not email:
            raise ValueError('Musisz podać email')
        email = self.normalize_email(email)
        user = self.model(email=email, username=username, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, username, password=None, **extra_fields):
        """Tworzy i zapisuje superużytkownika"""
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, username, password, **extra_fields)
    
# ---- UŻYTKOWNIK ----
class CustomUser(AbstractBaseUser, PermissionsMixin):
    """Niestandardowy model użytkownika używający email jako głównego identyfikatora"""
    
    email = models.EmailField(max_length=254, unique=True)
    username = models.CharField(max_length=150, unique=True)
    is_active = models.BooleanField(default=True)
    is_verified = models.BooleanField(default=False)
    last_login = models.DateTimeField(null=True, blank=True)
    first_login_rewarded = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    is_staff = models.BooleanField(default=False)

    objects = CustomUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return self.email
    

class AIModelChoices(models.TextChoices):
    """
    Definiuje dostępne modele AI jako wybór
    """
    GPT_4o = "gpt-4o", "OpenAI GPT-4o (Zbalansowany)"
    DEEPSEEK = "deepseek", "Deepseek (Szybki i Ekonomiczny)"
    CLAUDE_3_SONNET = "claude-3-sonnet", "Claude 3 Sonnet (Empatyczny)"

    
# ---- PROFIL UŻYTKOWNIKA ----
class PathChoices(models.TextChoices):
    OAZA_SPOKOJU = 'OAZA_SPOKOJU', 'Oaza Spokoju'
    PEWNY_KROK = 'PEWNY_KROK', 'Pewny Krok'
    SZTUKA_OPTYMIZMU = 'SZTUKA_OPTYMIZMU', 'Sztuka Optymizmu'

class UserProfile(models.Model):
    """
    Profil użytkownika powiazany z użytkownkiem.
    Przechowuje dodatkowe informacje o użytkowniku
    """

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
    display_name = models.CharField(max_length=100)
    birth_year = models.PositiveIntegerField(null=True, blank=True)
    study_consent = models.BooleanField(default=False)
    avatar_url = models.URLField(max_length=200, null=True, blank=True)

    ai_support_default_enabled = models.BooleanField(
        default=True,
        help_text="Czy domyślnie włączone jest wsparcie AI dla użytkownika"
    )

    ai_model_preference = models.CharField(
        max_length=20,
        choices=AIModelChoices.choices,
        default=AIModelChoices.GPT_4o,
        help_text="Preferowany model AI do interakcji w aplikacji"
    )
    
    has_seen_welcome_panel = models.BooleanField(default=False, help_text="Czy użytkownik widział już panel powitalny po onboardingu.")


    def __str__(self):
        return f'Profil {self.user.email} - {self.display_name}'
