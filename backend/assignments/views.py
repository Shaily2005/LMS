from django.utils import timezone
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from .models import Assignment, Submission
from .serializers import AssignmentSerializer, SubmissionSerializer


class IsCourseInstructorOrReadOnly(permissions.BasePermission):
    # Authenticated users can view assignments; only the owning course's
    # instructor can create/update/delete them.

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return bool(request.user and request.user.is_authenticated)
        return bool(request.user and request.user.is_authenticated and request.user.role == "instructor")

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.course.instructor_id == request.user.id


class AssignmentViewSet(viewsets.ModelViewSet):
    serializer_class = AssignmentSerializer
    permission_classes = [permissions.IsAuthenticated, IsCourseInstructorOrReadOnly]

    def get_queryset(self):
        queryset = Assignment.objects.all().order_by("due_date")
        course_id = self.request.query_params.get("course")
        if course_id:
            queryset = queryset.filter(course_id=course_id)
        return queryset

    def perform_create(self, serializer):
        course = serializer.validated_data.get("course")
        if course.instructor_id != self.request.user.id:
            raise PermissionDenied("You can only add assignments to your own courses.")
        serializer.save()


class SubmissionViewSet(viewsets.ModelViewSet):
    serializer_class = SubmissionSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "post", "head", "options", "patch"]

    def get_queryset(self):
        user = self.request.user
        if user.role == "instructor":
            queryset = Submission.objects.filter(
                assignment__course__instructor=user
            ).order_by("-submitted_at")
        else:
            queryset = Submission.objects.filter(student=user).order_by("-submitted_at")

        assignment_id = self.request.query_params.get("assignment")
        if assignment_id:
            queryset = queryset.filter(assignment_id=assignment_id)
        return queryset

    def create(self, request, *args, **kwargs):
        if request.user.role != "student":
            raise PermissionDenied("Only students can submit assignments.")

        assignment_id = request.data.get("assignment")
        file = request.data.get("file")

        # Resubmitting (same student + assignment) updates the existing
        # submission and clears any prior grade, since the file changed.
        submission, _ = Submission.objects.update_or_create(
            student=request.user,
            assignment_id=assignment_id,
            defaults={
                "file": file,
                "grade": None,
                "feedback": "",
                "submitted_at": timezone.now(),
            },
        )
        serializer = self.get_serializer(submission)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=["patch"])
    def grade(self, request, pk=None):
        submission = self.get_object()

        if request.user.role != "instructor" or submission.assignment.course.instructor_id != request.user.id:
            raise PermissionDenied("Only the course instructor can grade this submission.")

        grade = request.data.get("grade")
        feedback = request.data.get("feedback", submission.feedback)

        if grade is not None:
            try:
                grade = int(grade)
            except (TypeError, ValueError):
                return Response({"grade": "Must be a number."}, status=status.HTTP_400_BAD_REQUEST)
            if grade < 0 or grade > submission.assignment.total_marks:
                return Response(
                    {"grade": f"Must be between 0 and {submission.assignment.total_marks}."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        submission.grade = grade
        submission.feedback = feedback
        submission.save()

        serializer = self.get_serializer(submission)
        return Response(serializer.data)