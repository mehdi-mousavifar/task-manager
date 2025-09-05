from django.urls import path
from .views import Profile, Register

urlpatterns = [
    path("register/", Register.as_view(), name="register"),
    path("profile/", Profile.as_view(), name="profile"),
]
