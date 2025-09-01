from django.db import migrations

# --- DANE PODSTAWOWE ŚCIEŻEK ---
PATHS_DATA = [
    {
        "code_name": "OAZA_SPOKOJU",
        "display_name": "Oaza spokoju",
        "description": "Chcesz lepiej rozumieć swój stres i nauczyć się skutecznych metod relaksacji? Ta ścieżka da Ci praktyczne narzędzia do budowania wewnętrznej równowagi każdego dnia."
    },
    {
        "code_name": "PEWNY_KROK",
        "display_name": "Pewny krok",
        "description": "Gotów, by uwierzyć w siebie i swoją siłę? Ta ścieżka pomoże Ci dostrzegać swoje sukcesy, identyfikować mocne strony i budować solidny fundament trwałej pewności siebie."
    },
    {
        "code_name": "SZTUKA_OPTYMIZMU",
        "display_name": "Sztuka optymizmu",
        "description": "Chcesz nauczyć swój umysł dostrzegania jasnych stron i możliwości? Ta ścieżka to trening zmiany perspektywy, który pomoże Ci budować nadzieję i pozytywne nastawienie."
    }
]

# --- DANE PREZENTACYJNE ŚCIEŻEK ---
PATHS_PRESENTATION_DATA = {
    "OAZA_SPOKOJU": {
        "subtitle": "Naucz się radzić sobie ze stresem, odnajdź wewnętrzną równowagę i spokój",
        "icon": "🌿",
        "color_theme": "success",
        "bg_gradient": "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        "features": [
            "Większą świadomość swoich reakcji na stres",
            "Skuteczniejsze strategie radzenia sobie z napięciem",
            "Umiejętność szybkiego uspokajania się w trudnych chwilach",
            "Głębszy wgląd w to, co przywraca Ci wewnętrzną równowagę."
        ],
        "ideal_for": "chcesz poczuć więcej spokoju i kontroli",
        "display_order": 1
    },
    "PEWNY_KROK": {
        "subtitle": "Wzmacniaj wiarę w siebie, doceniaj swoje sukcesy, rozwijaj poczucie własnej skuteczności",
        "icon": "🕺",
        "color_theme": "primary",
        "bg_gradient": "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
        "features": [
            "Silniejsze poczucie własnej skuteczności i wiary w siebie!",
            "Umiejętność doceniania swoich codziennych osiągnięć",
            "Poznasz swoje talenty i mocne strony",
            "Będziesz rozmawiać ze sobą jak przyjaciel"
        ],
        "ideal_for": "chcesz wzmocnić wiarę w siebie",
        "display_order": 2
    },
    "SZTUKA_OPTYMIZMU": {
        "subtitle": "Naucz się dostrzegać jasne strony, zmień perspektywę, buduj nadzieję",
        "icon": "☀️",
        "color_theme": "warning",
        "bg_gradient": "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
        "features": [
            "Zwiększoną zdolność do dostrzegania pozytywów",
            "Umiejętność zmiany perspektywy na optymistyczną",
            "Większe poczucie nadziei i bardziej optymistyczne spojrzenie na przyszłość",
            "Większą odporność na negatywne myśli i bodźce"
        ],
        "ideal_for": "chcesz myśleć bardziej pozytywnie",
        "display_order": 3
    }
}

# --- DANE WARIANTÓW GRYWALIZACJI ---
VARIANTS_DATA = [
    {
        "variant_type": "POINTS_AND_LEVELS",
        "display_name": "Punkty & poziomy",
        "description": "Zbieraj XP i awansuj.",
        "config": {"levels": [100, 300, 600]},
        "is_active": True
    },
    {
        "variant_type": "BADGES_AND_ACHIEVEMENTS",
        "display_name": "Odznaki & osiągnięcia",
        "description": "Odblokowuj odznaki za kamienie milowe.",
        "config": {"badges": ["starter", "streak5", "guru"]},
        "is_active": True
    },
    {
        "variant_type": "NARRATIVE_JOURNEY",
        "display_name": "Narracyjna podróż",
        "description": "Przechodź rozdziały fabuły wraz z postępem.",
        "config": {"chapters": 10},
        "is_active": True
    }
]

def populate_data(apps, schema_editor):
    """Funkcja wstawiająca dane do bazy."""
    Path = apps.get_model('onboarding', 'Path')
    GamificationVariant = apps.get_model('onboarding', 'GamificationVariant')
    PathPresentation = apps.get_model('onboarding', 'PathPresentation')

    for path_data in PATHS_DATA:
        path_obj, created = Path.objects.update_or_create(
            code_name=path_data['code_name'], 
            defaults=path_data
        )
    
        presentation_data = PATHS_PRESENTATION_DATA.get(path_obj.code_name)
        if presentation_data:
            PathPresentation.objects.update_or_create(
                path=path_obj,
                defaults=presentation_data
            )
    for variant_data in VARIANTS_DATA:
        GamificationVariant.objects.update_or_create(
            variant_type=variant_data['variant_type'], 
            defaults=variant_data
        )

def unpopulate_data(apps, schema_editor):
    """Usuwanie danych, odwracanie migracji"""
    Path = apps.get_model('onboarding', 'Path')
    GamificationVariant = apps.get_model('onboarding', 'GamificationVariant')
    Path.objects.filter(code_name__in=[p['code_name'] for p in PATHS_DATA]).delete()
    GamificationVariant.objects.filter(variant_type__in=[v['variant_type'] for v in VARIANTS_DATA]).delete()

class Migration(migrations.Migration):

    dependencies = [
        ('onboarding', '0001_initial'),
        ('onboarding', '0003_pathpresentation'), 
    ]

    operations = [
        migrations.RunPython(populate_data, reverse_code=unpopulate_data),
    ]