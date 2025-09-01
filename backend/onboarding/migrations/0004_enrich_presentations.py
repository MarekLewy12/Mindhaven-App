from django.db import migrations

PRESENTATION_DETAILS_DATA = {
    "OAZA_SPOKOJU": {
        "philosophy": "Ścieżka 'Oaza Spokoju' koncentruje się na zrozumieniu, że stres jest naturalną częścią życia, ale nasza reakcja na niego nie musi być destrukcyjna. Nauczysz się praktycznych technik, które pozwolą Ci świadomie zarządzać napięciem i odnajdywać spokój nawet w trudnych sytuacjach, budując wewnętrzną siłę i równowagę.",
        "tools_in_path": [
            {"name": "Dziennik Stresu (AI Journal)", "desc": "Narzędzie do identyfikacji źródeł stresu i analizy wzorców myślowych, z opcjonalnym wsparciem AI, które pomoże Ci spojrzeć na sytuację z innej perspektywy."},
            {"name": "Kieszonkowy Trener Relaksu", "desc": "Baza prowadzonych ćwiczeń oddechowych i relaksacyjnych, które pomogą Ci szybko obniżyć napięcie w dowolnym miejscu i czasie."}
        ],
        "gamification_example": "Za każdy wpis w Dzienniku Stresu i ukończone ćwiczenie relaksacyjne będziesz zdobywać punkty (XP), odblokowywać odznaki 'Wojownika Spokoju' lub odkrywać kolejne części relaksującej historii o odnajdywaniu wewnętrznego ogrodu."
    },
    "PEWNY_KROK": {
        "philosophy": "Ścieżka 'Pewny Krok' opiera się na założeniu, że pewność siebie to umiejętność, którą można trenować. Skupimy się na docenianiu Twoich sukcesów, identyfikacji mocnych stron i przekształcaniu wewnętrznego krytyka we wspierającego sojusznika. Małe, regularne kroki zbudują solidny fundament Twojej wiary w siebie.",
        "tools_in_path": [
            {"name": "Konstruktor Pewności Siebie", "desc": "Miejsce do zapisywania swoich sukcesów, tych małych i dużych, oraz analizowania, jakie Twoje mocne strony doprowadziły do ich osiągnięcia."},
            {"name": "Rozbrajacz Wewnętrznego Krytyka", "desc": "Narzędzie, które pomoże Ci zidentyfikować, zrozumieć i przeformułować negatywne, krytyczne myśli na bardziej konstruktywne i wspierające."}
        ],
        "gamification_example": "Każdy zanotowany sukces to 'Cegiełka Pewności', którą dokładasz do budowy swojej wewnętrznej twierdzy. Zdobywaj odznaki za konsekwencję lub odblokowuj kolejne etapy podróży bohatera, który odkrywa swoją moc."
    },
    "SZTUKA_OPTYMIZMU": {
        "philosophy": "Ścieżka 'Sztuka Optymizmu' uczy, że optymizm nie jest ignorowaniem trudności, lecz świadomym poszukiwaniem dobra i możliwości. Będziesz trenować swój umysł w dostrzeganiu jasnych stron, praktykowaniu wdzięczności i budowaniu nadziei, co przekłada się na większą odporność psychiczną.",
        "tools_in_path": [
            {"name": "Pozytywna Perspektywa", "desc": "Narzędzie do ćwiczenia zmiany perspektywy – przekształcania trudnych sytuacji i negatywnych myśli w okazje do nauki i rozwoju."},
            {"name": "Dziennik Dobrych Chwil", "desc": "Twoja osobista kolekcja 'iskierek nadziei' – małych i dużych momentów, które przyniosły Ci radość, inspirację lub poczucie wdzięczności."}
        ],
        "gamification_example": "Każdy wpis w Dzienniku Dobrych Chwil to 'nasiono', które sadzisz w swoim wirtualnym ogrodzie. Obserwuj, jak Twój ogród rozkwita dzięki regularnej praktyce. Zdobywaj punkty za optymistyczne przeformułowania lub odkrywaj historię o latarniku, który rozświetla mrok."
    }
}

def populate_presentation_details(apps, schema_editor):
    """
    Funkcja wypełniająca nowe pola w modelu PathPresentation danymi.
    """
    PathPresentation = apps.get_model('onboarding', 'PathPresentation')
    for code_name, details in PRESENTATION_DETAILS_DATA.items():
        PathPresentation.objects.filter(path__code_name=code_name).update(
            philosophy=details.get("philosophy", ""),
            tools_in_path=details.get("tools_in_path", []),
            gamification_example=details.get("gamification_example", "")
        )

def unpopulate_presentation_details(apps, schema_editor):
    """
    Funkcja czyszcząca dane z nowych pól przy cofaniu migracji.
    """
    PathPresentation = apps.get_model('onboarding', 'PathPresentation')
    PathPresentation.objects.update(
        philosophy="",
        tools_in_path=[],
        gamification_example=""
    )

class Migration(migrations.Migration):

    dependencies = [
        ('onboarding', '0003_pathpresentation_gamification_example_and_more'),
    ]

    operations = [
        migrations.RunPython(populate_presentation_details, reverse_code=unpopulate_presentation_details),
    ]