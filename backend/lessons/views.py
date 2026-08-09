from rest_framework import viewsets, permissions
from rest_framework.exceptions import PermissionDenied

from .models import Lesson
from .serializers import LessonSerializer


class IsCourseInstructorOrReadOnly(permissions.BasePermission):
    # Authenticated users can view lessons; only the owning course's
    # instructor can create/update/delete them.

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return bool(request.user and request.user.is_authenticated)
        return bool(request.user and request.user.is_authenticated and request.user.role == "instructor")

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.course.instructor_id == request.user.id


class LessonViewSet(viewsets.ModelViewSet):
    serializer_class = LessonSerializer
    permission_classes = [permissions.IsAuthenticated, IsCourseInstructorOrReadOnly]

    def get_queryset(self):
        queryset = Lesson.objects.all().order_by("order", "created_at")
        course_id = self.request.query_params.get("course")
        if course_id:
            queryset = queryset.filter(course_id=course_id)
        return queryset

    def perform_create(self, serializer):
        course = serializer.validated_data.get("course")
        if course.instructor_id != self.request.user.id:
            raise PermissionDenied("You can only add lessons to your own courses.")
        serializer.save()