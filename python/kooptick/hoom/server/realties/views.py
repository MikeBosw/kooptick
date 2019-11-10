from rest_framework.permissions import IsAuthenticated
from rest_framework.viewsets import ModelViewSet

from realties.models import Realty
from realties.serializers import RealtySerializer


class RealtyViewSet(ModelViewSet):
    queryset = Realty.objects.all()
    serializer_class = RealtySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        if user.is_superuser:
            return queryset
        return queryset.filter(user=user)

    def get_serializer(self, *args, **kwargs):
        # If an array is passed, set serializer to many. Enables bulk creation.
        if isinstance(kwargs.get('data', {}), list):
            kwargs['many'] = True
        return super().get_serializer(*args, **kwargs)

    def perform_create(self, serializer):
        serializer.save(requester=self.request.user)
