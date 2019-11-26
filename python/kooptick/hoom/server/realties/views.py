import uuid

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from realties.models import Realty
from realties.serializers import RealtySerializer
from users.models import User


class RealtyViewSet(ModelViewSet):
    queryset = Realty.objects.all()
    serializer_class = RealtySerializer
    permission_classes = [IsAuthenticated]

    def list(self, request, *args, **kwargs):
        user = request.user
        target_user_id = request.query_params.get('user_id', str(user.id))
        if str(user.id) != target_user_id and not user.is_superuser:
            return Response('{"error": "forbidden"}',
                            status=status.HTTP_401_UNAUTHORIZED)
        try:
            uuid.UUID(str(target_user_id))
        except ValueError:
            return Response('{"error": "no such user"}',
                            status=status.HTTP_400_BAD_REQUEST)
        if not User.objects.filter(id=target_user_id).exists():
            return Response('{"error": "no such user"}',
                            status=status.HTTP_400_BAD_REQUEST)
        return super().list(request, *args, **kwargs)

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        target_user_id = self.request.query_params.get('user_id', str(user.id))
        target_user = User.objects.get(id=target_user_id)
        return queryset.filter(user=target_user).order_by('name')

    def get_serializer(self, *args, **kwargs):
        # If an array is passed, set serializer to many. Enables bulk creation.
        if isinstance(kwargs.get('data', {}), list):
            kwargs['many'] = True
        return super().get_serializer(*args, **kwargs)

    def perform_create(self, serializer):
        serializer.save(requester=self.request.user)
