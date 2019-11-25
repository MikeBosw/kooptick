from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import User

DEFAULT_FIELDS = (
    'id',
    'username',
    'email',
    'display_name',
    'phone_number',
    'first_name',
    'last_name',
    'gender',
)


class HoomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def update(self, instance, validated_data):
        raise NotImplementedError

    def create(self, validated_data):
        raise NotImplementedError

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        hoom_role = 'admin' if user.is_superuser else 'user'
        token['https://hasura.io/jwt/claims'] = {
            'x-hasura-allowed-roles': [hoom_role],
            'x-hasura-default-role': hoom_role,
            'x-hasura-user-id': str(user.id),
        }
        token['https://hoom.kooptick.com/api/v1/token/'] = {
            'x-hoom-roles': [hoom_role],
            'x-hoom-user-id': str(user.id),
            'x-hoom-username': str(user.username),
        }
        return token


class UserDefaultSerializer(serializers.HyperlinkedModelSerializer):
    """
    Used for sign-ins.
    """

    class Meta:
        model = User
        fields = DEFAULT_FIELDS


class UserWithJwtSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = User
        fields = DEFAULT_FIELDS + ('token', 'password')

    token = serializers.SerializerMethodField()
    password = serializers.CharField(write_only=True)

    def get_token(self, user_to_serialize):
        token = HoomTokenObtainPairSerializer.get_token(user_to_serialize)
        return {'refresh': str(token), 'access': str(token.access_token)}

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        instance = self.Meta.model(**validated_data)
        if password is not None:
            instance.set_password(password)
        instance.save()
        return instance
