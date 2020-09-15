import uuid

from rest_framework import viewsets, status, mixins, generics
from rest_framework.decorators import action
from rest_framework.pagination import CursorPagination
from rest_framework.permissions import IsAuthenticated, BasePermission, \
    SAFE_METHODS
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import User
from .serializers import UserDefaultSerializer, UserWithJwtSerializer, \
    HoomTokenObtainPairSerializer
from .util import SERVICE_ID_BY_USERNAME


class HoomTokenImpersonatePairView(generics.GenericAPIView):
    def post(self, request, *args, **kwargs):
        if not request.user.is_superuser:
            return Response({"error": "Forbidden."},
                            status.HTTP_401_UNAUTHORIZED)
        if 'target_user_id' not in request.data:
            return Response({"error": "Missing field: target_user_id"},
                            status.HTTP_400_BAD_REQUEST)
        target_user_id = request.data['target_user_id']
        try:
            uuid.UUID(str(target_user_id))
        except ValueError:
            return Response({"error": "No such user."},
                            status=status.HTTP_400_BAD_REQUEST)
        if not User.objects.filter(id=target_user_id).exists():
            return Response({"error": "No such user."},
                            status=status.HTTP_400_BAD_REQUEST)
        target_user = User.objects.get(id=target_user_id)
        token = HoomTokenObtainPairSerializer.get_token(target_user)
        return Response(
            {'refresh': str(token), 'access': str(token.access_token)},
            status.HTTP_200_OK)


class HoomTokenObtainPairView(TokenObtainPairView):
    serializer_class = HoomTokenObtainPairSerializer


class CursorPaginationByDateJoined(CursorPagination):
    ordering = '-date_joined'


class IsAuthenticatedOrReadingOrCreating(BasePermission):
    """
    The request is authenticated as a user, or is a read-only request.
    """

    def has_permission(self, request, view):
        return bool(
            request.method in SAFE_METHODS or
            request.method == 'POST' or
            request.user and
            request.user.is_authenticated
        )


class UserViewSet(mixins.CreateModelMixin, mixins.RetrieveModelMixin,
                  mixins.UpdateModelMixin, mixins.DestroyModelMixin,
                  mixins.ListModelMixin, viewsets.GenericViewSet):
    queryset = User.objects.all()
    serializer_class = UserDefaultSerializer
    pagination_class = CursorPaginationByDateJoined
    permission_classes = [IsAuthenticatedOrReadingOrCreating]

    def perform_update(self, serializer):
        serializer.save(update_fields=[
            'password',
            'phone_number',
            'first_name',
            'last_name',
            'gender',
        ])

    @action(methods=['get'], detail=False, permission_classes=[IsAuthenticated])
    def current(self, request, version='v1'):
        user = User.objects.get(id=request.user.id)
        serializer = self.get_serializer(user)
        return Response(serializer.data)

    def perform_destroy(self, instance):
        if not self.request.user.is_superuser:
            return Response('Forbidden.', status=status.HTTP_401_UNAUTHORIZED)
        instance.delete()

    def create(self, request, *args, **kwargs):
        if request.user.is_authenticated and not request.user.is_superuser:
            return Response('Already logged in.',
                            status=status.HTTP_400_BAD_REQUEST)
        if 'email' not in request.data:
            request.data['email'] = request.data['username']
        if 'username' not in request.data:
            request.data['username'] = request.data['email']
        # store the case-sensitive version of their username
        request.data['display_name'] = request.data['username']
        # ...but make the primary key lowercase.
        request.data['email'] = request.data['email'].lower()
        request.data['username'] = request.data['username'].lower()
        # forbid service accounts from being created.
        if request.data['username'] in SERVICE_ID_BY_USERNAME:
            return Response('Unavailable.', status=status.HTTP_400_BAD_REQUEST)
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
