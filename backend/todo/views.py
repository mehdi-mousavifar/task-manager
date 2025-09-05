# todo/views.py
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from .models import Project, Task, TaskImage
from .serializers import ProjectSerializer, TaskSerializer, TaskImageSerializer
from django.db.models import Q
from rest_framework.parsers import MultiPartParser, FormParser


class TaskListApiView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, format=None):
        qs = Task.objects.filter(owner=request.user).select_related("project")

        project_id = request.query_params.get("project")
        if project_id:
            qs = qs.filter(project_id=project_id)

        # ← add this:
        q = request.query_params.get("q")
        if q:
            qs = qs.filter(Q(title__icontains=q) | Q(description__icontains=q))

        # optional: also filter by status/priority arrays
        statuses = request.query_params.getlist("status")
        if statuses:
            qs = qs.filter(status__in=statuses)

        priorities = request.query_params.getlist("priority")
        if priorities:
            qs = qs.filter(priority__in=priorities)

        qs = qs.order_by("-created_at")
        ser = TaskSerializer(qs, many=True, context={"request": request})
        return Response(ser.data,status=status.HTTP_200_OK)


    def post(self, request, format=None):
        ser = TaskSerializer(data=request.data, context={"request": request})
        ser.is_valid(raise_exception=True)
        # owner attached in serializer.create()
        ser.save()
        return Response(ser.data, status=status.HTTP_201_CREATED)


class TaskDetailApiView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def _owned(self, pk, user):
        return get_object_or_404(Task, pk=pk, owner=user)

    def get(self, request, pk, format=None):
        obj = self._owned(pk, request.user)
        ser = TaskSerializer(obj, context={"request": request})

        return Response(ser.data, status=status.HTTP_200_OK)

    def patch(self, request, pk, format=None):
        obj = self._owned(pk, request.user)
        ser = TaskSerializer(obj, data=request.data, partial=True, context={"request": request})
        ser.is_valid(raise_exception=True)
        ser.save()
        return Response(ser.data, status=status.HTTP_200_OK)

    def put(self, request, pk, format=None):
        obj = self._owned(pk, request.user)
        ser = TaskSerializer(obj, data=request.data, context={"request": request})
        ser.is_valid(raise_exception=True)
        ser.save()
        return Response(ser.data, status=status.HTTP_200_OK)

    def delete(self, request, pk, format=None):
        obj = self._owned(pk, request.user)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)



class ProjectListApiView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, format=None):
        qs = (
            Project.objects
            .filter(owner=request.user)
            .order_by("-created_at")
        )
        ser = ProjectSerializer(qs, many=True, context={"request": request})
        return Response(ser.data, status=status.HTTP_200_OK)

    def post(self, request, format=None):
        ser = ProjectSerializer(data=request.data, context={"request": request})
        ser.is_valid(raise_exception=True)
        # owner attached in serializer.create()
        ser.save()
        return Response(ser.data, status=status.HTTP_201_CREATED)
    

class ProjectDetailApiView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def _owned(self, pk, user):
        return get_object_or_404(Project, pk=pk, owner=user)

    def get(self, request, pk, format=None):
        obj = self._owned(pk, request.user)
        ser = ProjectSerializer(obj, context={"request": request})

        return Response(ser.data, status=status.HTTP_200_OK)

    def patch(self, request, pk, format=None):
        obj = self._owned(pk, request.user)
        ser = ProjectSerializer(obj, data=request.data, partial=True, context={"request": request})
        ser.is_valid(raise_exception=True)
        ser.save()
        return Response(ser.data, status=status.HTTP_200_OK)

    def delete(self, request, pk, format=None):
        obj = self._owned(pk, request.user)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    
class TaskImageListCreateApiView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_task(self, pk, user):
        return get_object_or_404(Task, pk=pk, owner=user)

    def get(self, request, pk):
        task = self.get_task(pk, request.user)
        qs = task.images.all() # type: ignore
        ser = TaskImageSerializer(qs, many=True, context={"request": request})
        return Response(ser.data)

    def post(self, request, pk):
        task = self.get_task(pk, request.user)
        files = request.FILES.getlist("files")
        if not files and "file" in request.FILES:
            files = [request.FILES["file"]]
        if not files:
            return Response({"detail": "No files uploaded"}, status=400)
        created = []
        for f in files:
            img = TaskImage.objects.create(owner=request.user, task=task, image=f)
            created.append(img)

        ser = TaskImageSerializer(created, many=True, context={"request": request})
        return Response(ser.data, status=status.HTTP_201_CREATED)

class TaskImageDetailApiView(APIView):
    """
    DELETE /todo/task/images/<img_id> -> delete one image (owner check)
    """
    permission_classes = [permissions.IsAuthenticated]


    def get(self, request, img_id, format=None):
        img = get_object_or_404(TaskImage, pk=img_id, owner=request.user)
        ser = TaskImageSerializer(img, context={"request": request})
        return Response(ser.data, status=200)


    def delete(self, request, img_id, format=None):
        img = get_object_or_404(TaskImage, pk=img_id, owner=request.user)
        img.image.delete(save=False)  # remove file from storage
        img.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)