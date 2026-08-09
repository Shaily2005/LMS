from rest_framework import serializers
from .models import Assignment, Submission


class AssignmentSerializer(serializers.ModelSerializer):
    attachment = serializers.FileField(required=False, allow_null=True)
    submission_count = serializers.IntegerField(
        source="submissions.count", read_only=True
    )

    class Meta:
        model = Assignment
        fields = [
            "id",
            "course",
            "title",
            "description",
            "due_date",
            "total_marks",
            "attachment",
            "submission_count",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class SubmissionSerializer(serializers.ModelSerializer):
    student = serializers.StringRelatedField(read_only=True)
    assignment = serializers.PrimaryKeyRelatedField(queryset=Assignment.objects.all())

    class Meta:
        model = Submission
        fields = [
            "id",
            "assignment",
            "student",
            "file",
            "submitted_at",
            "grade",
            "feedback",
        ]
        read_only_fields = ["id", "student", "submitted_at", "grade", "feedback"]