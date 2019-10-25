from rest_framework import viewsets, status, mixins
from rest_framework.pagination import CursorPagination
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from .models import User
from .serializers import UserDefaultSerializer, UserWithJwtSerializer


class CursorPaginationByDateJoined(CursorPagination):
    ordering = '-date_joined'


class UserViewSet(mixins.CreateModelMixin, mixins.RetrieveModelMixin,
                  mixins.UpdateModelMixin, mixins.DestroyModelMixin,
                  mixins.ListModelMixin, viewsets.GenericViewSet):
    queryset = User.objects.all()
    serializer_class = UserDefaultSerializer
    pagination_class = CursorPaginationByDateJoined
    permission_classes = [IsAuthenticatedOrReadOnly]

    def perform_update(self, serializer):
        serializer.save(update_fields=[
            'password',
            'phone_number',
            'first_name',
            'last_name',
            'gender',
        ])

    def perform_destroy(self, instance):
        if not self.request.user.is_superuser:
            return Response('Forbidden.', status=status.HTTP_401_UNAUTHORIZED)
        instance.delete()

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return User.objects.all()
        return User.objects.filter(id=user.id)

    def post(self, request, format=None):
        serializer = UserWithJwtSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
