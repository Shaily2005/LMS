from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from .views import UserViewSet
from .auth_views import RegisterView

router = DefaultRouter()
router.register(r"users", UserViewSet, basename="user")

urlpatterns = [
    path("", include(router.urls)),

    # Register
    path("register/", RegisterView.as_view(), name="register"),

    # Login
    path("login/", TokenObtainPairView.as_view(), name="login"),

    # Refresh Token
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
]