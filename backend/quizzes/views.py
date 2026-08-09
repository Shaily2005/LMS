from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from .models import Quiz, Question, QuizAttempt
from .serializers import QuizSerializer, QuestionSerializer, QuizAttemptSerializer


class IsCourseInstructorOrReadOnly(permissions.BasePermission):
    # Authenticated users can view quizzes; only the owning course's
    # instructor can create/update/delete them (or their questions).

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return bool(request.user and request.user.is_authenticated)
        return bool(request.user and request.user.is_authenticated and request.user.role == "instructor")

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        course = obj.course if hasattr(obj, "course") else obj.quiz.course
        return course.instructor_id == request.user.id


class QuizViewSet(viewsets.ModelViewSet):
    serializer_class = QuizSerializer
    permission_classes = [permissions.IsAuthenticated, IsCourseInstructorOrReadOnly]

    def get_permissions(self):
        # Submitting answers is a student action, not a course-instructor
        # write - it needs its own scope instead of the generic
        # instructor-only object permission used for create/update/delete.
        if self.action == "submit":
            return [permissions.IsAuthenticated()]
        return super().get_permissions()

    def get_queryset(self):
        queryset = Quiz.objects.all().order_by("id")
        course_id = self.request.query_params.get("course")
        if course_id:
            queryset = queryset.filter(course_id=course_id)
        return queryset

    def perform_create(self, serializer):
        course = serializer.validated_data.get("course")
        if course.instructor_id != self.request.user.id:
            raise PermissionDenied("You can only add quizzes to your own courses.")
        serializer.save()

    @action(detail=True, methods=["post"])
    def submit(self, request, pk=None):
        quiz = self.get_object()

        if request.user.role != "student":
            raise PermissionDenied("Only students can submit quiz answers.")

        submitted_answers = request.data.get("answers", {})
        if not isinstance(submitted_answers, dict):
            return Response(
                {"detail": "answers must be an object of question id -> chosen letter."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        questions = quiz.questions.all()
        score = 0
        for question in questions:
            chosen = submitted_answers.get(str(question.id))
            if chosen and chosen.lower() == question.correct_answer.lower():
                score += 1

        attempt, _ = QuizAttempt.objects.update_or_create(
            quiz=quiz,
            student=request.user,
            defaults={
                "answers": submitted_answers,
                "score": score,
                "total_questions": questions.count(),
            },
        )
        serializer = QuizAttemptSerializer(attempt)
        return Response(serializer.data, status=status.HTTP_200_OK)


class QuestionViewSet(viewsets.ModelViewSet):
    serializer_class = QuestionSerializer
    permission_classes = [permissions.IsAuthenticated, IsCourseInstructorOrReadOnly]

    def get_permissions(self):
        # Checking an answer is a student action, not a course-instructor
        # write - needs its own scope like Quiz.submit does.
        if self.action == "check":
            return [permissions.IsAuthenticated()]
        return super().get_permissions()

    def get_queryset(self):
        queryset = Question.objects.all().order_by("id")
        quiz_id = self.request.query_params.get("quiz")
        if quiz_id:
            queryset = queryset.filter(quiz_id=quiz_id)
        return queryset

    def perform_create(self, serializer):
        quiz = serializer.validated_data.get("quiz")
        if quiz.course.instructor_id != self.request.user.id:
            raise PermissionDenied("You can only add questions to your own quizzes.")
        serializer.save()

    @action(detail=True, methods=["post"])
    def check(self, request, pk=None):
        # Lightweight per-question check for instant feedback while taking a
        # quiz - doesn't touch QuizAttempt; the final /submit/ call on the
        # quiz is still what actually records the graded attempt.
        question = self.get_object()

        if request.user.role != "student":
            raise PermissionDenied("Only students can check quiz answers.")

        chosen = str(request.data.get("answer", "")).lower()
        is_correct = chosen == question.correct_answer.lower()

        return Response({
            "correct": is_correct,
            "correct_answer": question.correct_answer,
        })


class QuizAttemptViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = QuizAttemptSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == "instructor":
            return QuizAttempt.objects.filter(
                quiz__course__instructor=user
            ).order_by("-submitted_at")
        return QuizAttempt.objects.filter(student=user).order_by("-submitted_at")