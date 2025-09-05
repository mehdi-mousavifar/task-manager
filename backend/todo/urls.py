from django.contrib import admin
from django.urls import path, include

from todo.views import ProjectDetailApiView, ProjectListApiView, TaskDetailApiView, TaskListApiView, TaskImageListCreateApiView, TaskImageDetailApiView


urlpatterns = [
    path("task/list/", TaskListApiView.as_view(), name="task_list"),
    path("task/detail/<int:pk>/", TaskDetailApiView.as_view(), name="task_detail"),
    path("project/list/", ProjectListApiView.as_view(), name="task_list"),
    path("project/detail/<int:pk>/", ProjectDetailApiView.as_view(), name="project-detail"),
    path("task/<int:pk>/images/", TaskImageListCreateApiView.as_view(), name="task-images"),
    path("task/images/<int:img_id>/", TaskImageDetailApiView.as_view(), name="task-image-detail"),
]
