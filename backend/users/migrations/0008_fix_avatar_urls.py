from django.db import migrations
from django.templatetags.static import static


def forwards_func(apps, schema_editor):
    UserProfile = apps.get_model('users', 'UserProfile')

    prefetched = UserProfile.objects.filter(avatar_url__startswith='/static/avatars/')
    for profile in prefetched.iterator():
        filename = profile.avatar_url.split('/')[-1]
        profile.avatar_url = static(f'avatars/{filename}')
        profile.save(update_fields=['avatar_url'])


def reverse_func(apps, schema_editor):
    UserProfile = apps.get_model('users', 'UserProfile')

    prefetched = UserProfile.objects.filter(avatar_url__contains='avatars/')
    for profile in prefetched.iterator():
        filename = profile.avatar_url.split('/')[-1]
        profile.avatar_url = f'/static/avatars/{filename}'
        profile.save(update_fields=['avatar_url'])


class Migration(migrations.Migration):

    dependencies = [
        ('users', '0007_userprofile_ai_support_default_enabled'),
    ]

    operations = [
        migrations.RunPython(forwards_func, reverse_func),
    ]
