from rest_framework import serializers
from .models import Certificate


class CertificateSerializer(serializers.ModelSerializer):
    student = serializers.StringRelatedField(read_only=True)
    course_title = serializers.CharField(source="course.title", read_only=True)

    class Meta:
        model = Certificate
        fields = [
            "id",
            "student",
            "course",
            "course_title",
            "certificate_id",
            "issued_at",
        ]
        read_only_fields = fields