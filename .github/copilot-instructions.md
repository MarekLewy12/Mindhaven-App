# Copilot Instructions - MindHaven/Positive!

## Architektura projektu

**MindHaven** to aplikacja wsparcia psychologicznego z grywalizacją i AI. **Django (backend) + React (frontend)**, uruchamianie przez **Docker Compose**.

### Struktura modułowa

- **Backend**: Django z aplikacjami domenowymi (`users`, `tools`, `gamification`, `onboarding`, `analytics`)
- **Frontend**: React z kontekstami (`AuthContext`, `UserContext`, `NotificationContext`)
- **Uruchamianie**: `docker compose up --build` (zawsze pytaj czy nie jest już uruchomione)

### Bezpieczeństwo danych

```python
# Wrażliwe dane ZAWSZE z EncryptedTextField/EncryptedJSONField
from encrypted_fields.fields import EncryptedTextField, EncryptedJSONField

user_input = EncryptedTextField()  # input użytkownika
conversation_history = EncryptedJSONField()  # historia rozmów AI
```

## Wzorce implementacyjne

### Backend - Django

```python
# 1. Modele z choices i relacjami
class AIJournalEntry(models.Model):
    class ToolType(models.TextChoices):
        NAVIGATOR_SPOKOJU = 'NAVIGATOR_SPOKOJU', 'Navigator Spokoju'

    session_id = models.UUIDField(default=uuid.uuid4, editable=False)
    user_input = EncryptedTextField()

# 2. Serwisy w services.py, nie w views
def process_activity(user, action_type, **kwargs):
    # Centralna logika biznesowa

# 3. Factory pattern dla AI
class AIServiceFactory:
    @staticmethod
    def create_service(model_name):
        return AIServiceFactory._services.get(model_name)()
```

### Frontend - React

```jsx
// 1. Konteksty zamiast prop drilling
const { user } = useAuth();
const { showNotification } = useNotification();

// 2. Guard komponenty
<RequireOnboarding>
  <DashboardPage />
</RequireOnboarding>

// 3. Layout patterns
<Route element={<AppLayout />}>  // dla aplikacji
<Route element={<Layout />}>     // dla auth stron
```

### Gamifikacja - A/B/C testing

```python
# System automatycznie przypisuje wariant (nie wybiera użytkownik)
class VariantType(models.TextChoices):
    POINTS_AND_LEVELS = 'POINTS_AND_LEVELS'      # XP/poziomy
    BADGES_AND_ACHIEVEMENTS = 'BADGES_AND_ACHIEVEMENTS'  # odznaki
    NARRATIVE_JOURNEY = 'NARRATIVE_JOURNEY'      # fabuła

# Nagrody w services.py, nie w views
ACTION_REWARDS = {
    'AI_TOOL_NAVIGATOR_SPOKOJU': {
        'base_xp': 10,
        'deep_reflection_bonus_xp': 5,
    }
}
```

## Kluczowe pliki do zrozumienia wzorców

- **Backend API**: `backend/positive_backend/urls.py` - struktura endpointów
- **Modele grywalizacji**: `backend/gamification/models.py` - XP/odznaki/narracja
- **Serwisy AI**: `backend/gamification/services.py` - Factory pattern, logika biznesowa
- **React routing**: `frontend/src/App.js` - Layout patterns, guards
- **Konteksty**: `frontend/src/context/AuthContext.jsx` - state management

## Workflow developera

```bash
# Uruchomienie (Docker - preferowane)
docker compose up --build

# Migracje (z kontenera)
docker compose exec backend python manage.py makemigrations
docker compose exec backend python manage.py migrate

# Testy
docker compose exec backend python manage.py test
cd frontend && npm test
```

## Konwencje kodowania

### Django

- **Importy**: standardowe → zewnętrzne → lokalne
- **Serwisy**: logika biznesowa w `services.py`, nie w `views.py`
- **Migracje**: tylko przez `makemigrations`, nigdy ręcznie
- **Analityka**: użyj `log_user_activity()` dla trackingu

### React

- **Komponenty**: PascalCase, komponenty funkcyjne z hooks
- **Pliki**: camelCase.jsx dla komponentów
- **State**: konteksty dla globalnego, local state dla komponentów
- **API**: centralne wywołania przez serwisy, nie bezpośrednio w komponentach

## Praca z AI tools

```python
# Narzędzia AI mają session_id i structured conversation_history
ai_entry = AIJournalEntry.objects.create(
    user=user,
    tool_type='NAVIGATOR_SPOKOJU',
    session_id=uuid.uuid4(),
    conversation_history=[{
        'role': 'user',
        'type': 'input',
        'payload': {'text': user_message},
        'timestamp': timezone.now().isoformat()
    }]
)

# Async tasks dla AI processing
from .tasks import process_ai_memory_distillation
process_ai_memory_distillation.delay(ai_entry.id)
```

## Specyficzne dla projektu

- **Ścieżki**: 3 ścieżki tematyczne (Oaza Spokoju, Pewny Krok, Sztuka Optymizmu)
- **AI Memory**: fragmenty pamięci z destylacją w tle (Celery tasks)
- **Docker secrets**: używaj `backend/.env`, nigdy nie commituj sekretów
- **Committy**: Conventional Commits (`feat:`, `fix:`, `refactor:`)

Pytaj o szczegóły jeśli coś nie jest jasne - projekt ma złożone wzorce AI i grywalizacji.
