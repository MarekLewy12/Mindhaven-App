from rest_framework import viewsets, permissions
from .models import StressJournal
from .serializers import StressJournalSerializer

class StressJournalViewSet(viewsets.ModelViewSet):
    serializer_class = StressJournalSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return StressJournal.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)