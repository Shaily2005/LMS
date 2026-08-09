from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("courses.urls")),
    path("api/", include("users.urls")),
    path("api/", include("lessons.urls")),
    path("api/", include("progress.urls")),
    path("api/", include("assignments.urls")),
    path("api/", include("quizzes.urls")),
    path("api/", include("certificates.urls")),

    path("api/login/", TokenObtainPairView.as_view()),
    path("api/refresh/", TokenRefreshView.as_view()),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    from django.http import JsonResponse

def api_root(request):
    return JsonResponse({"status": "LMS API is running", "docs": "/api/"})

urlpatterns = [
    path("", api_root),
    path("admin/", admin.site.urls),
    ...
]