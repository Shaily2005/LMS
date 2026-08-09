from rest_framework import viewsets, permissions
from .models import User
from .serializers import UserSerializer


class UserViewSet(viewsets.ModelViewSet):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        # Users can only ever see/edit their own record - this previously had
        # no permission checks at all and leaked every user's data to anyone.
        return User.objects.filter(id=self.request.user.id)