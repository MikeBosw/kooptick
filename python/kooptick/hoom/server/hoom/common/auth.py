from abc import abstractmethod

from rest_framework.exceptions import PermissionDenied
from rest_framework.viewsets import ModelViewSet


class AuthorizingModelViewSet(ModelViewSet):

    @abstractmethod
    def get_model(self) -> type:
        pass

    def get_queryset(self):
        queryset = super().get_queryset()
        if not self.request.user.is_superuser:
            queryset = self.filter_query_by_user(queryset)
        return queryset

    def filter_query_by_user(self, queryset):
        return queryset.filter(user=self.request.user)

    def perform_create(self, serializer):
        obj = self.get_model()(**serializer.validated_data)
        for permission in self.get_permissions():
            if not permission.has_object_permission(self.request, self, obj):
                raise PermissionDenied()
        super().perform_create(serializer)
        return obj
