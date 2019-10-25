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

    def create(self, request, *args, **kwargs):
        serializer = UserWithJwtSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data,
                        status=status.HTTP_201_CREATED,
                        headers=headers)

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return User.objects.all()
        return User.objects.filter(id=user.id)
