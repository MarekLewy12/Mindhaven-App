from django.db import migrations

# Dane ścieżek
PATHS_DATA = [
    {
        "code_name": "OAZA_SPOKOJU",
        "display_name": "Oaza Spokoju",
        "description": "Ścieżka redukcji stresu, mindfulness i wewnętrznego balansu."
    },
    {
        "code_name": "PEWNY_KROK",
        "display_name": "Pewny Krok",
        "description": "Budowanie pewności siebie poprzez sukcesy i pozytywny dialog wewnętrzny."
    },
    {
        "code_name": "SZTUKA_OPTYMIZMU",
        "display_name": "Sztuka Optymizmu",
        "description": "Kultywowanie optymizmu i nadziei, skupienie na dobrych chwilach."
    }
]

# Dane grywalizacji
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
    """wstawienie danych do bazy"""
    Path = apps.get_model('onboarding', 'Path')
    GamificationVariant = apps.get_model('onboarding', 'GamificationVariant')

    # Tworzymy ścieżki
    for path_data in PATHS_DATA:
        Path.objects.update_or_create(code_name=path_data['code_name'], defaults=path_data)

    # Tworzymy warianty grywalizacji
    for variant_data in VARIANTS_DATA:
        GamificationVariant.objects.update_or_create(variant_type=variant_data['variant_type'], defaults=variant_data)

def unpopulate_data(apps, schema_editor):
    """Funkcja, która usunie dane"""
    Path = apps.get_model('onboarding', 'Path')
    GamificationVariant = apps.get_model('onboarding', 'GamificationVariant')

    Path.objects.filter(code_name__in=[p['code_name'] for p in PATHS_DATA]).delete()
    GamificationVariant.objects.filter(variant_type__in=[v['variant_type'] for v in VARIANTS_DATA]).delete()

class Migration(migrations.Migration):

    dependencies = [
        ('onboarding', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(populate_data, reverse_code=unpopulate_data),
    ]