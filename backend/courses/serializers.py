from rest_framework import serializers
from .models import Course, Enrollment


class CourseSerializer(serializers.ModelSerializer):
    instructor = serializers.StringRelatedField(read_only=True)
    instructor_id = serializers.PrimaryKeyRelatedField(source="instructor", read_only=True)
    enrolled_count = serializers.IntegerField(source="enrollments.count", read_only=True)

    class Meta:
        model = Course
        fields = [
            "id",
            "instructor",
            "instructor_id",
            "title",
            "description",
            "thumbnail",
            "enrolled_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "instructor", "created_at", "updated_at"]


class EnrollmentSerializer(serializers.ModelSerializer):
    # Writable so the client can POST {"course": <id>} to enroll.
    course = serializers.PrimaryKeyRelatedField(queryset=Course.objects.all())
    # Nested read-only representation so the frontend doesn't need a second request.
    course_detail = CourseSerializer(source="course", read_only=True)
    student = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = Enrollment
        fields = ["id", "student", "course", "course_detail", "enrolled_at"]
        read_only_fields = ["id", "student", "enrolled_at"]

    def validate_course(self, course):
        request = self.context.get("request")
        if request is not None and request.user.is_authenticated:
            if Enrollment.objects.filter(student=request.user, course=course).exists():
                raise serializers.ValidationError("You are already enrolled in this course.")
        return course