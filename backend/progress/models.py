from django.db import models
from django.conf import settings
from lessons.models import Lesson


class Progress(models.Model):
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )

    lesson = models.ForeignKey(
        Lesson,
        on_delete=models.CASCADE
    )

    completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.student.username} - {self.lesson.title}"