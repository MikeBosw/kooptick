from rest_framework import viewsets
from rest_framework.pagination import CursorPagination
from rest_framework.permissions import IsAdminUser

from .models import User
from .serializers import UserSerializer


class CursorPaginationByDateJoined(CursorPagination):
    ordering = '-date_joined'


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    pagination_class = CursorPaginationByDateJoined
    permission_classes = [IsAdminUser]

