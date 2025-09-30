# Zasady repozytorium

## Struktura projektu i moduły

- `frontend/`: aplikacja React (CRA), kod w `src/`, statyki w `public/`.
- `backend/`: Django + DRF, aplikacje domenowe w podkatalogach, uruchamiane przez `manage.py`.
- `docker-compose.yml`: orkiestracja dev (PostgreSQL, Redis, frontend, backend, worker Celery).
- `dbdata/`, `db-backup/`: dane i kopie zapasowe bazy (nie edytuj ręcznie).
- `app-docs/`: dokumenty projektowe.

## Komendy: build, test, dev

Dev (Docker, rekomendowane):

- Uruchom całość: `docker compose up --build`
- Backend shell: `docker compose exec backend bash`
- Migracje: `docker compose exec backend python manage.py migrate`

Frontend lokalnie (bez Dockera):

- Instalacja: `cd frontend && npm ci`
- Start: `npm start` ([http://localhost:3000](http://localhost:3000))
- Build: `npm run build`
- Testy: `npm test`

Backend lokalnie (bez Dockera):

- Wirtualne środowisko + deps: `cd backend && pip install -r requirements.txt`
- Migracje: `python manage.py migrate`
- Serwer: `python manage.py runserver 0.0.0.0:8000`
- Testy: `python manage.py test`

## Styl kodu i nazewnictwo

- JavaScript/React: Prettier (skrypt w `frontend`), komponenty `PascalCase`, pliki modułów `camelCase.js`, style w obrębie komponentów.
- Python/Django: PEP8, 4 spacje, moduły `snake_case.py`, klasy `PascalCase`, funkcje/zmienne `snake_case`.
- Importy grupuj logicznie (standardowe, zewnętrzne, lokalne). Długie linie łam zgodnie z konwencjami.

## Testy

- Frontend: Jest + React Testing Library (`npm test`). Testy obok komponentów lub w `__tests__/`, nazwa `*.test.js`.
- Backend: wbudowany runner Django (`manage.py test`). Testy w `tests/` w obrębie aplikacji.
- Pokrycie: cel min. 70% dla nowego kodu; testuj logikę domenową i krytyczne ścieżki.

## Commity i Pull Requesty

- Styl commitów: Conventional Commits, np. `feat: ...`, `fix: ...`, `chore: ...`, `docs: ...`, `refactor: ...`, `test: ...`.
- PR musi zawierać: krótki opis celu, link do issue, kroki weryfikacji, zrzuty ekranu dla zmian UI, checklistę migracji/zmian env.
- Commity zawsze robi Marek, programista. Sugeruj ewentualne momenty kiedy warto zrobić commit.

## Konfiguracja i bezpieczeństwo

- Sekrety w `.env` (root, `backend/.env`, `frontend/.env`); nie commituj haseł/kluczy.
- Baza: Postgres z `docker-compose`; Redis dla Celery. Migracje wersjonuj, kopie w `db-backup/`.

## Architektura (skrót)

- Frontend (React) komunikuje się z backendem (Django REST) przez HTTP; zadania asynchroniczne obsługuje Celery + Redis. Dane trwałe w Postgres.
- Zwróć uwagę, że projekt zawiera pewne elementy z wersji aplikacji 1.0 (sprzed grywalizacji), przykładowo narzędzia obecne w "/tools", pozytywna galeria, pozytywny dziennik. Jeszcze nie wiem co zrobić z tymi narzędziami. Wersja 2.0 to nowa wersja, z grywalizacją i narzędziami opisanymi w dokumentacji do której masz dostęp.

## Jak pracuj z tym repo (profil i preferencje)

- **Język**: komunikuj się po polsku, zwięźle i konkretnie.
- **Tryb uruchamiania**: preferuj **Docker Compose**. Jeśli proponujesz tryb lokalny, uzasadnij. Zanim zaproponujesz uruchomienie kontenerów - PYTAJ czy kontenery nie są już uruchomione.
- **Plan → diff → testy → commit**: przed edycją zaproponuj plan w punktach; po edycji pokaż **diff**; uruchom testy jeśli uważasz to za konieczne; zaproponuj **commit** jeśli to odpowiedni moment.
- **Bezpieczeństwo**: nie dotykaj `dbdata/`, `db-backup/`, nie publikuj sekretów, nie zmieniaj ustawień produkcyjnych.
- **Zakres edycji**: modyfikuj tylko pliki w `backend/` i `frontend/`. Czytaj dokumentację z `app-docs`.

**Build frontendu (lokalnie)**

```bash
cd frontend && npm ci && npm run build
```

## Zasady edycji kodu przez agenta

- **Migrations**: twórz tylko przez `python manage.py makemigrations` i odpal `migrate`. Nie edytuj ręcznie plików w `migrations/`. Pamiętaj że migracje są uruchamiane z kontenera.
- **API kontrakty**: przy zmianie serializerów/endpointów zaktualizuj testy w `tests/` i krótki opis w `app-docs/`.
- **Frontend**: pilnuj spójności komponentów (PascalCase), trzymaj logikę w hookach, minimalizuj stan globalny.
- **Observability**: nie usuwaj logowania aktywności/analityki w backendzie.
- **Sekrety**: nigdy nie wypisuj wartości `.env` w logach ani w commitach.

## Git – operacje i styl zmian

- **Branch naming**: `feat/…`, `fix/…`, `chore/…`, `docs/…`.
- **Commity**: proponuj treść (Conventional Commits).
- **PR**: raczej bez PR, chyba że Marek stwierdzi inaczej. Możesz proponować PR.

## Kiedy prosić o potwierdzenie (wymagane)

- Zmiany schematu bazy, migracje niszczące, reset danych.
- Dodanie paczek, zmiana wersji frameworków.
- Operacje na gałęzi głównej (`positive-2.0`) lub tagowanie wersji.
- Modyfikacje w `docker-compose.yml`, `settings.py`, polityce CORS/autoryzacji.

## Co ignorować / czego nie ruszać

- `dbdata/`, `db-backup/` (artefakty danych, kopie).
- Pliki z sekretami `.env*`.
- Pliki wygenerowane przez build (np. `frontend/build/`).

## Jak agent uruchamia testy (WSL + Docker)

**Cel:** zawsze uruchamiaj testy z poziomu WSL (np. Ubuntu) na działających kontenerach Docker Compose.

**Zasady ogólne**

- Środowisko: używaj WSL. Komendy wykonuj przez `/bin/bash -lc "{COMMAND}"`.
- Zanim zaproponujesz start kontenerów – ZAPYTAJ: „Czy kontenery Docker Compose są już uruchomione?”  
  Jeśli „tak” → nie podnoś ich. Jeśli „nie” → `docker compose up -d` (po zgodzie).
- Nie używaj `sudo` do Dockera.
- Uruchamiaj komendy testowe dokładnie w docelowym kształcie (np. `docker compose exec backend ...`). Sandbox będzie blokować wykonanie więc ZAWSZE poproś o zgodę na uruchomienie z odpowiednimi uprawnieniami na początku uruchamiania komend, nie uruchamiaj komend w inny sposób, zawsze proś mnie o zgodę bo inaczej docker.sock będzie blokować.

## Format raportu po zadaniu

Po każdej większej operacji wygeneruj krótkie podsumowanie:

- **Co zmieniono** (plik → linie, skrót diffu)
- **Dlaczego** (1–3 zdania)
- **Jak zweryfikowano** (testy, uruchomione komendy)
- **Ryzyka** (jeśli istnieją)
- **Propozycja commitów** (lista commitów z opisami)
