
from rest_framework import serializers
from .models import Project, Task, TaskImage

class TaskImageSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = TaskImage
        fields = ["id", "caption", "url", "image", "created_at"]
        read_only_fields = ["id", "created_at", "url"]

    def get_url(self, obj):
        request = self.context.get("request")
        if request and obj.image:
            return request.build_absolute_uri(obj.image.url)
        return obj.image.url if obj.image else None


class TaskSerializer(serializers.ModelSerializer):
    # Use a PK field and restrict its queryset to the current user's projects
    project = serializers.PrimaryKeyRelatedField(
        queryset=Project.objects.all(), allow_null=True, required=False
    )
    images = TaskImageSerializer(many=True, read_only=True)

    class Meta:
        model = Task
        fields = [
            "id", "project", "title", "description", "status", "priority",
            "due_date", "completed_at", "created_at", "updated_at", "images"
        ]
        read_only_fields = ["id", "completed_at", "created_at", "updated_at"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        request = self.context.get("request")
        if request and request.user and request.user.is_authenticated:
            # Only allow selecting projects owned by the current user
            self.fields["project"].queryset = Project.objects.filter(owner=request.user)

    def validate_project(self, value):
        # value will be a Project instance or None
        if value is None:
            return value
        request = self.context.get("request")
        if not request or not request.user or not request.user.is_authenticated:
            raise serializers.ValidationError("Authentication required.")
        if value.owner_id != request.user.id:
            raise serializers.ValidationError("You don't own this project.")
        return value

    def create(self, validated_data):
        request = self.context.get("request")
        assert request and request.user.is_authenticated, "Authentication required."
        return Task.objects.create(owner=request.user, **validated_data)

    def update(self, instance, validated_data):
        # If project is being changed, ensure it's owned by the user (redundant safeguard)
        if "project" in validated_data:
            self.validate_project(validated_data["project"])

        # Maintain completed_at when status goes to DONE
        status_val = validated_data.get("status", instance.status)
        if status_val == Task.Status.DONE and not instance.completed_at:
            from django.utils import timezone
            instance.completed_at = instance.completed_at or timezone.now()

        return super().update(instance, validated_data)
    
    
class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        
        fields = [
            "id",
            "title",
            "description",
            "created_at",
        ]
        read_only_fields = ["id", "created_at", ]
    def create(self, validated_data):
        # Attach owner automatically; never trust client for owner
        request = self.context.get("request")
        assert request and request.user.is_authenticated, "Authentication required."
        return Project.objects.create(owner=request.user, **validated_data)
        



