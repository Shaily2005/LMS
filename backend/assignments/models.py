from django.conf import settings
from django.db import models
from courses.models import Course


class Assignment(models.Model):
    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="assignments"
    )

    title = models.CharField(max_length=200)

    description = models.TextField()

    due_date = models.DateTimeField()

    total_marks = models.PositiveIntegerField(default=100)

    attachment = models.FileField(
        upload_to="assignments/",
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Submission(models.Model):
    assignment = models.ForeignKey(
        Assignment,
        on_delete=models.CASCADE,
        related_name="submissions"
    )

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="assignment_submissions"
    )

    file = models.FileField(upload_to="submissions/")

    submitted_at = models.DateTimeField(auto_now_add=True)

    grade = models.PositiveIntegerField(blank=True, null=True)

    feedback = models.TextField(blank=True)

    class Meta:
        unique_together = ("assignment", "student")

    def __str__(self):
        return f"{self.student} - {self.assignment}"