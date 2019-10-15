from django.urls import path
from rest_framework.urlpatterns import format_suffix_patterns

from . import views

app_name = 'users'

urlpatterns = format_suffix_patterns([
    path('', views.UserViewSet, name='user-set'),
])

