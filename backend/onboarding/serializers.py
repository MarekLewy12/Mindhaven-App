from rest_framework import serializers
from .models import Path, UserPathSelection, GamificationUserAssignment
from .services import assign_variant

class PathSelectSerializer(serializers.Serializer):
    path_id = serializers.PrimaryKeyRelatedField(
        queryset=Path.objects.all(),
        source="path",
        help_text="ID wybranej ścieżki"
    )

    def create(self, validated_data):
        user = self.context["request"].user

        if hasattr(user, "path_selection"):
            raise serializers.ValidationError("Ścieżka została już wybrana.")

        selection = UserPathSelection.objects.create(
            user=user,
            completed_onboarding=True,
            **validated_data
        )

        assign_variant(user) # Losowe przypisanie wariantu grywalizacji
        return selection


class PathStatusSerializer(serializers.Serializer):
    onboarding_completed = serializers.BooleanField()
    path = serializers.CharField(allow_null=True)
    variant = serializers.CharField(allow_null=True)

    @classmethod
    def build_from_user(cls, user):
        try:
            selection = user.path_selection
            path_name = selection.path.display_name
            onboarding_completed = selection.completed_onboarding
        except UserPathSelection.DoesNotExist:
            path_name = None
            onboarding_completed = False

        try:
            variant = user.gamification_assignment.variant.display_name
        except GamificationUserAssignment.DoesNotExist:
            variant = None

        return cls({
            "onboarding_completed": onboarding_completed,
            "path": path_name,
            "variant": variant,
        })


class PathListSerializer(serializers.ModelSerializer):
    subtitle = serializers.CharField(source='presentation.subtitle', read_only=True)
    icon = serializers.CharField(source='presentation.icon', read_only=True)
    color_theme = serializers.CharField(source='presentation.color_theme', read_only=True)
    bg_gradient = serializers.CharField(source='presentation.bg_gradient', read_only=True)
    features = serializers.JSONField(source='presentation.features', read_only=True)
    ideal_for = serializers.CharField(source='presentation.ideal_for', read_only=True)
    philosophy = serializers.CharField(source='presentation.philosophy', read_only=True)
    tools_in_path = serializers.JSONField(source='presentation.tools_in_path', read_only=True)
    gamification_example = serializers.CharField(source='presentation.gamification_example', read_only=True)

    class Meta:
        model = Path
        fields = [
            'id', 'code_name', 'display_name', 'description', 
            # nowe pola, dotyczące wyglądu
            'subtitle', 'icon', 'color_theme', 'bg_gradient', 'features', 'ideal_for',
            # rozszerzony opis dla modala
            'philosophy', 'tools_in_path', 'gamification_example'
        ]
