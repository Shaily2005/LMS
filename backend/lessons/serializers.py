from rest_framework import serializers
from .models import Lesson


class LessonSerializer(serializers.ModelSerializer):
    video = serializers.FileField(required=False, allow_null=True)

    class Meta:
        model = Lesson
        fields = "__all__"