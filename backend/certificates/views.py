from rest_framework import viewsets, permissions

from .models import Certificate
from .serializers import CertificateSerializer


class CertificateViewSet(viewsets.ReadOnlyModelViewSet):
    # Certificates are auto-issued (see progress/views.py) - there's no
    # manual create/update/delete via the API, only viewing your own.
    serializer_class = CertificateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == "instructor":
            return Certificate.objects.filter(course__instructor=user).order_by("-issued_at")
        return Certificate.objects.filter(student=user).order_by("-issued_at")