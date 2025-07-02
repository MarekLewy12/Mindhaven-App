from django.http import JsonResponse
from .models import HelloMessage

def hello_world(request):
    msg = HelloMessage.objects.create(text="Witaj w Positive!")
    return JsonResponse({
        "id": msg.id,
        "text": msg.text,
        "created_at": msg.created_at,
    })
