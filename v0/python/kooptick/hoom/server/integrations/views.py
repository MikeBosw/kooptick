from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.viewsets import ModelViewSet

from integrations.models import Integration
from integrations.serializers import IntegrationSerializer
from users.util import SERVICE_ID_BY_USERNAME, FICK


class IntegrationViewSet(ModelViewSet):
    queryset = Integration.objects.all()
    serializer_class = IntegrationSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        queryset = super().get_queryset()
        if SERVICE_ID_BY_USERNAME.get(self.request.user.username) == FICK:
            return queryset.order_by('vendor')
        return queryset.filter(user=self.request.user).order_by('vendor')

    def perform_create(self, serializer):
        serializer.save(requester=self.request.user)

    def perform_update(self, serializer):
        serializer.save(requester=self.request.user)

    def perform_destroy(self, instance):
        if not self.request.user.is_superuser:
            if instance.user != self.request.user:
                raise PermissionDenied()
