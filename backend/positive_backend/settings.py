"""
Django settings for positive_backend project.
"""

from pathlib import Path
import environ
from celery.schedules import crontab
import os
import environ
from datetime import timedelta

# Initialize environment variables
env = environ.Env(
    DEBUG=(bool, False),
    SECRET_KEY=(str, ""),
    DB_PORT=(int, 5432),
)

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent


ENV_FILE = os.getenv("ENV_FILE")
if ENV_FILE and Path(ENV_FILE).exists():
    environ.Env.read_env(ENV_FILE)
elif (BASE_DIR / ".env.dev").exists():
    environ.Env.read_env(BASE_DIR / ".env.dev")
elif (BASE_DIR / ".env").exists():
    environ.Env.read_env(BASE_DIR / ".env")


DEBUG = env.bool("DEBUG", default=False)
SECRET_KEY = env("SECRET_KEY")
SALT_KEY = env('SALT_KEY')

def _csv(name, default=""):
    raw = os.getenv(name, default)
    return [x.strip() for x in raw.split(",") if x.strip()]

if DEBUG:
    ALLOWED_HOSTS = _csv("DJANGO_ALLOWED_HOSTS") or _csv("ALLOWED_HOSTS") or ["localhost", "127.0.0.1", "backend"]
    CORS_ALLOWED_ORIGINS = _csv("CORS_ALLOWED_ORIGINS", "http://localhost:3000")
    CSRF_TRUSTED_ORIGINS = _csv("CSRF_TRUSTED_ORIGINS", "http://localhost:3000")
else:
    # PROD
    ALLOWED_HOSTS = _csv("DJANGO_ALLOWED_HOSTS") or _csv("ALLOWED_HOSTS")
    CORS_ALLOWED_ORIGINS = _csv("CORS_ALLOWED_ORIGINS")
    CSRF_TRUSTED_ORIGINS = _csv("CSRF_TRUSTED_ORIGINS")

    # Bezpieczniki
    SECURE_SSL_REDIRECT = os.getenv("SECURE_SSL_REDIRECT", "1") == "1"
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")


# Application definition
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'django_celery_beat',
    'django_celery_results',
    
    # Third party apps
    'rest_framework',
    'corsheaders',
    'drf_spectacular',
    
    # Local apps
    'users',
    'tools',
    'gamification',
    'onboarding',
    'analytics',
    'notifications',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]


ROOT_URLCONF = 'positive_backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates'],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {
        "console": {"class": "logging.StreamHandler"},
    },
    "loggers": {
        "django": {"handlers": ["console"], "level": "INFO"},
        "django.request": {"handlers": ["console"], "level": "ERROR", "propagate": True},
        "django.db.backends": {"handlers": ["console"], "level": "ERROR"},
    },
}

WSGI_APPLICATION = 'positive_backend.wsgi.application'

# Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': env('DB_NAME'),
        'USER': env('DB_USER'),
        'PASSWORD': env('DB_PASSWORD'),
        'HOST': env('DB_HOST'),
        'PORT': env('DB_PORT'),
    }
}

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]

# Internationalization
LANGUAGE_CODE = 'pl-pl'
TIME_ZONE = 'Europe/Warsaw'

USE_I18N = True
USE_TZ = True

# Static files
STATIC_URL = "/backend-static/"
STATIC_ROOT = "/app/staticfiles"
STATICFILES_DIRS = [ BASE_DIR / "users" / "static" ]


# Default primary key field type
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# Django REST Framework configuration
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
        # 'rest_framework.authentication.SessionAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
    'DEFAULT_SCHEMA_CLASS': 'drf_spectacular.openapi.AutoSchema',
    'DEFAULT_THROTTLE_RATES': {
        'success_vault_burst': '10/minute',
        'success_vault_sustained': '100/day',
    },
}

# drf-spectacular settings
SPECTACULAR_SETTINGS = {
    'TITLE': 'MindHaven API',
    'DESCRIPTION': 'API documentation for MindHaven - mental health and wellbeing platform',
    'VERSION': '2.0.0',
    'SERVE_INCLUDE_SCHEMA': False,
    'SCHEMA_PATH_PREFIX': '/api/v1/',
}

# CORS settings
CORS_ALLOWED_ORIGINS = env.list('CORS_ALLOWED_ORIGINS')
CORS_ALLOW_CREDENTIALS = True

AUTH_USER_MODEL = 'users.CustomUser'

# Celery configuration
CELERY_BROKER_URL = 'redis://redis:6379/0'
CELERY_RESULT_BACKEND = 'django-db'
CELERY_ACCEPT_CONTENT = ['json']
CELERY_TASK_SERIALIZER = 'json'
CELERY_RESULT_SERIALIZER = 'json'
CELERY_TIMEZONE = 'Europe/Warsaw'
CELERY_RESULT_EXTENDED = True

# SimpleJWT configuration
SIMPLE_JWT = {
    'UPDATE_LAST_LOGIN': True,
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=30),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
}

EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'
DEFAULT_FROM_EMAIL = env('DEFAULT_FROM_EMAIL', default='noreply@mindhaven.dev')

FRONTEND_URL = env('FRONTEND_URL', default='http://localhost:3000')


# Automatyczne zbieranie danych analitycznych
CELERY_BEAT_SCHEDULE = {
    'calculate-metrics-for-all-users-nightly': {
        'task': 'analytics.tasks.calculate_metrics_for_all_active_users',
        'schedule': crontab(minute=0, hour=3),  # Codziennie o 3:00 w nocy
    },
    'close-inactive-chat-sessions': {
        'task': 'tools.tasks.close_inactive_chat_sessions',
        'schedule': crontab(minute='*/15'),  # Co 15 minut
    },
}

PATH_CHAT_DISTILLATION_COOLDOWN_SECONDS = int(
    os.getenv('PATH_CHAT_DISTILLATION_COOLDOWN_SECONDS', 300)
)

PATH_CHAT_CONTEXT_FRAGMENT_LIMIT = int(
    os.getenv('PATH_CHAT_CONTEXT_FRAGMENT_LIMIT', 10)
)

PATH_CHAT_CONTEXT_HISTORY_LIMIT = int(
    os.getenv('PATH_CHAT_CONTEXT_HISTORY_LIMIT', 12)
)

PATH_CHAT_SESSION_INACTIVITY_MINUTES = int(
    os.getenv('PATH_CHAT_SESSION_INACTIVITY_MINUTES', 60)
)

MOOD_CHECKIN_COOLDOWN_MINUTES = int(os.getenv("MOOD_CHECKIN_COOLDOWN_MINUTES", 60))
