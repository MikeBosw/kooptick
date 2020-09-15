from abc import abstractmethod
from typing import OrderedDict

from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import BasePermission
from rest_framework.viewsets import ModelViewSet


class ValidatedDataPermission(BasePermission):

    def has_instance_permission(self, request, validated_data: OrderedDict):
        return True


class AuthorizingModelViewSet(ModelViewSet):

    def get_queryset(self):
        queryset = super().get_queryset()
        if not self.request.user.is_superuser:
            queryset = self.filter_query_by_user(queryset)
        return queryset

    def filter_query_by_user(self, queryset):
        return queryset.filter(user=self.request.user)

    def perform_create(self, serializer):
        for permission in self.get_permissions():
            if not isinstance(permission, ValidatedDataPermission):
                continue
            if not permission.has_instance_permission(self.request, serializer.validated_data):
                raise PermissionDenied()
        super().perform_create(serializer)
