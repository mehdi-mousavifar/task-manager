from django.contrib import admin
from .models import Project, Task, TaskImage


class TaskInline(admin.TabularInline):
    model = Task
    fields = ("title", "status", "priority", "due_date")
    extra = 0
    show_change_link = True


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "owner", "created_at")
    list_filter = ("created_at",)
    search_fields = ("title", "description", "owner__username", "owner__email")
    date_hierarchy = "created_at"
    inlines = [TaskInline]


@admin.action(description="Mark selected tasks as Done")
def mark_done(modeladmin, request, queryset):
    updated = queryset.update(status=Task.Status.DONE)
    modeladmin.message_user(request, f"{updated} task(s) marked as done.")


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ("title", "project", "owner", "status", "priority", "due_date", "created_at")
    list_filter = ("status", "priority", "due_date", "created_at")
    search_fields = ("title", "description", "project__title", "owner__username", "owner__email")
    autocomplete_fields = ("project", "owner")  # nice UX for FKs
    date_hierarchy = "due_date"
    ordering = ("-created_at",)
    list_editable = ("status", "priority")  # quick edits from list page
    actions = [mark_done]

    # Optional: set owner to the current user when creating in admin
    def save_model(self, request, obj, form, change):
        if not change and not obj.owner_id:
            obj.owner = request.user
        super().save_model(request, obj, form, change)



@admin.register(TaskImage)
class TaskImagesAdmin(admin.ModelAdmin):
    list_display = ("task", "image", "caption", "created_at")
    ordering = ("-created_at",)