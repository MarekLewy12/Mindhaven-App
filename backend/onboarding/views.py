from rest_framework.generics import CreateAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from .serializers import PathSelectSerializer, PathStatusSerializer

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