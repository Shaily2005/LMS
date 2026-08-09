from rest_framework import viewsets, permissions
from rest_framework.exceptions import PermissionDenied

from .models import Course, Enrollment
from .serializers import CourseSerializer, EnrollmentSerializer


class IsInstructorOrReadOnly(permissions.BasePermission):
    """Anyone can browse courses; only instructors can create/edit/delete them."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.role == "instructor")

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.instructor_id == request.user.id


class CourseViewSet(viewsets.ModelViewSet):
    serializer_class = CourseSerializer

    def get_permissions(self):
        # Browsing (list/retrieve) is public, e.g. the homepage's Featured
        # Courses section is shown to visitors who aren't logged in yet.
        if self.action in ("list", "retrieve"):
            return [IsInstructorOrReadOnly()]
        return [permissions.IsAuthenticated(), IsInstructorOrReadOnly()]

    def get_queryset(self):
        queryset = Course.objects.all().order_by("-created_at")
        # Instructors managing their own dashboard can request only their courses.
        if self.request.query_params.get("mine") == "true":
            if not self.request.user.is_authenticated:
                return Course.objects.none()
            queryset = queryset.filter(instructor=self.request.user)
        return queryset

    def perform_create(self, serializer):
        serializer.save(instructor=self.request.user)


class EnrollmentViewSet(viewsets.ModelViewSet):
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == "instructor":
            # Instructors can see enrollments for courses they teach.
            return Enrollment.objects.filter(course__instructor=user).order_by("-enrolled_at")
        # Students only ever see their own enrollments.
        return Enrollment.objects.filter(student=user).order_by("-enrolled_at")

    def perform_create(self, serializer):
        if self.request.user.role != "student":
            raise PermissionDenied("Only students can enroll in courses.")
        serializer.save(student=self.request.user)