from rest_framework import viewsets, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from .models import Progress
from .serializers import ProgressSerializer


class ProgressViewSet(viewsets.ModelViewSet):
    serializer_class = ProgressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == "instructor":
            return Progress.objects.filter(lesson__course__instructor=user)
        return Progress.objects.filter(student=user)

    def create(self, request, *args, **kwargs):
        if request.user.role != "student":
            raise PermissionDenied("Only students can mark lesson progress.")

        lesson_id = request.data.get("lesson")
        completed = request.data.get("completed", True)

        progress, _ = Progress.objects.update_or_create(
            student=request.user,
            lesson_id=lesson_id,
            defaults={"completed": completed},
        )
        serializer = self.get_serializer(progress)
        return Response(serializer.data, status=status.HTTP_200_OK)