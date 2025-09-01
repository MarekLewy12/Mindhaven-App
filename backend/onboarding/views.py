from rest_framework.generics import CreateAPIView, ListAPIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from .serializers import PathSelectSerializer, PathStatusSerializer, PathListSerializer
from .models import Path

class PathSelectView(CreateAPIView):
    serializer_class = PathSelectSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        super().create(request, *args, **kwargs)
        return Response({"onboarding_completed": True})

class PathStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = PathStatusSerializer.build_from_user(request.user)
        return Response(serializer.data)


class PathListView(ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PathListSerializer
    pagination_class = None
    queryset = Path.objects.order_by('presentation__display_order', 'id')
