from django.conf import settings
from django.db import models
from django.utils import timezone



class Project(models.Model):
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="projects",
    )
    title = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-created_at",)
        constraints = [
            # Prevent duplicate project titles per user (optional)
            models.UniqueConstraint(
                fields=["owner", "title"], name="uniq_project_title_per_owner"
            )
        ]

    def __str__(self):
        return self.title


class Task(models.Model):
    class Status(models.TextChoices):
        TODO = "todo", "To do"
        IN_PROGRESS = "in_progress", "In progress"
        DONE = "done", "Done"

    class Priority(models.TextChoices):
        LOW = "low", "Low"
        MEDIUM = "medium", "Medium"
        HIGH = "high", "High"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="tasks",
    )
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="tasks",
        null=True,
        blank=True,
    )

    title = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)

    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.TODO
    )
    priority = models.CharField(
        max_length=10, choices=Priority.choices, default=Priority.MEDIUM
    )

    due_date = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-created_at",)
        indexes = [
            models.Index(fields=["status", "due_date"]),
            models.Index(fields=["priority"]),
        ]
        constraints = [
        models.CheckConstraint(
             name="completed_when_done",
            check=(
            models.Q(status="done", completed_at__isnull=False)
            | ~models.Q(status="done")
        ),
    )
]

    def mark_done(self):
        self.status = self.Status.DONE
        self.completed_at = self.completed_at or timezone.now()

    def __str__(self):
        return self.title



# todo/models.py

def task_image_upload_to(instance, filename):
    # e.g. task_images/2025/08/26/<user_id>/<task_id>_<filename>
    from datetime import datetime
    d = datetime.utcnow()
    return f"task_images/{d:%Y/%m/%d}/{instance.owner_id}/{instance.task_id}_{filename}"

class TaskImage(models.Model):
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="task_images"
    )
    task = models.ForeignKey(
        "todo.Task", on_delete=models.CASCADE, related_name="images"
    )
    image = models.ImageField(upload_to=task_image_upload_to)
    caption = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return f"Image for Task {self.task_id}" # type: ignore
