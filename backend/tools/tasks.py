# TEST CELERY
from celery import shared_task

@shared_task
def add(x, y):
    print(f"Add task received: {x} + {y}")
    return x + y
