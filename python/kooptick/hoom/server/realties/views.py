from rest_framework.permissions import IsAuthenticated
from rest_framework.viewsets import ModelViewSet

from realties.models import Realty
from realties.serializers import RealtySerializer


class RealtyViewSet(ModelViewSet):
    queryset = Realty.objects.all()
    serializer_class = RealtySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # TODO: only return realties belonging to the requester
        return super().get_queryset()

    # TODO: enforce that the realty's user is always the requester
