from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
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

    def perform_create(self, serializer):
        if not self.request.user.is_superuser:
            if self.request.user != serializer.data['user']:
                return Response('You can only add realties for yourself.',
                                status=status.HTTP_400_BAD_REQUEST)
        super().perform_create(serializer)
