# MindHaven

MindHaven to webowa aplikacja wspierająca budowanie odporności psychicznej poprzez krótkie, prowadzone ćwiczenia oraz spersonalizowane wsparcie AI. Aplikacja pomaga zatrzymać się na moment, nazwać stan, zebrać zasoby, wzmocnić wewnętrzną narrację i zamienić intencje na małe, wykonalne kroki.

Aplikacja (produkcyjnie): https://mindhaven.dev

---

## Co potrafi MindHaven

MindHaven łączy spójny zestaw narzędzi rozwojowych z personalizacją opartą o pamięć AI. Użytkownik pracuje w stałym, prostym rytmie: zauważenie → gromadzenie → wzmocnienie → działanie, a system uczy się kontekstu i dopasowuje wsparcie.

Kluczowe elementy:

- rdzeń aplikacji oparty o cykl narzędzi,
- narzędzia tematyczne w trzech ścieżkach rozwoju,
- kontekstowy asystent AI i mechanizm pamięci AI,
- grywalizacja wspierająca regularność i zaangażowanie,
- panel postępów i historii aktywności.

---

## Rdzeń aplikacji: cykl narzędzi

1. Kompas Nastroju  
   Szybki check-in emocji i krótkie wsparcie w danym momencie.

2. Sejf Sukcesów  
   Miejsce gromadzenia sukcesów, osiągnięć i ważnych wglądów – buduje zasoby na trudniejsze dni.

3. Generator Afirmacji  
   Generuje afirmacje oparte o realne doświadczenia użytkownika, korzystając z zawartości Sejfu Sukcesów.

4. Generator Małych Kroków  
   Pomaga rozbić cel lub problem na małe działania, które da się wykonać bez przeciążenia.

---

## Ścieżki tematyczne

MindHaven oferuje trzy ścieżki rozwoju, każda z własnymi narzędziami wspierającymi pracę nad konkretnym obszarem:

- Oaza Spokoju – redukcja napięcia i praca ze stresem,
- Pewny Krok – wzmacnianie pewności siebie i poczucia własnej wartości,
- Sztuka Optymizmu – praca z perspektywą, wdzięcznością i nadzieją.

---

## AI i personalizacja (Memory Engine)

Aplikacja korzysta z mechanizmu pamięci AI, który przetwarza interakcje z narzędziami i destyluje je do krótkich, użytecznych “fragmentów pamięci” (np. wglądy, sukcesy, nastroje, zmartwienia). Dzięki temu:

- asystent AI potrafi odnosić się do wcześniejszych kontekstów,
- generowane treści są bardziej trafne i “osadzone” w realnym doświadczeniu użytkownika,
- narzędzia (np. afirmacje, małe kroki) bazują na zgromadzonych zasobach.

---

## Grywalizacja

System grywalizacji jest realizowany w trzech uzupełniających się podejściach:

- punkty doświadczenia i poziomy,
- odznaki i kolekcje osiągnięć,
- mechanizm narracyjny (postęp fabularny).

Aplikacja przyznaje nagrody za regularność i korzystanie z narzędzi, wspierając utrzymanie praktyki w czasie.

---

## Prywatność i bezpieczeństwo danych

Dane wprowadzane podczas pracy z narzędziami (np. treści sesji i zapisy wspierające personalizację) są przechowywane z myślą o bezpieczeństwie, a wrażliwe obszary są zabezpieczone po stronie backendu.

---

## Zrzuty ekranu

<img src="docs/screens/01-hero.png" width="49%"> <img src="docs/screens/02-dashboard.png" width="49%">

<img src="docs/screens/03-tools.png" width="49%"> <img src="docs/screens/04-vault.png" width="49%">

<img src="docs/screens/05-ai-memory.png" width="49%"> <img src="docs/screens/06-ai-chat.png" width="49%">

<img src="docs/screens/07-gamification.png" width="49%"> <img src="docs/screens/08-paths.png" width="49%">

---

## Stos technologiczny

Frontend:

- React, react-router-dom
- Styled Components / react-bootstrap
- framer-motion, axios

Backend:

- Django + Django REST Framework
- Celery + Redis (zadania w tle)
- JWT (uwierzytelnianie)

Baza danych:

- PostgreSQL

DevOps / Produkcja:

- Docker + Docker Compose
- Nginx (reverse proxy)
- GitHub Actions (CI/CD)
- DigitalOcean (VPS)

---

## Architektura na produkcji (w skrócie)

- Nginx obsługuje ruch HTTPS i kieruje żądania do API oraz aplikacji SPA.
- Backend działa jako Django (Gunicorn), baza danych to PostgreSQL.
- Zadania asynchroniczne (np. przetwarzanie pamięci AI i metryki) realizuje Celery z brokerem Redis.
