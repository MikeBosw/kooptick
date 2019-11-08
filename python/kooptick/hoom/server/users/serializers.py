from datetime import datetime

from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from wiring.settings import SIMPLE_JWT
from .models import User

DEFAULT_FIELDS = (
    'username',
    'email',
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
        hasura_role = 'admin' if user.is_superuser else 'user'
        token['https://hasura.io/jwt/claims'] = {
            'x-hasura-allowed-roles': [hasura_role],
            'x-hasura-default-role': hasura_role,
            'x-hasura-user-id': user.username,
        }
        return token

    def validate(self, attrs):
        # stash the current time
        from_time = datetime.now()
        # get_token is called within super().validate
        data = super().validate(attrs)
        # this is conservative by some slim amount
        expiry = from_time + SIMPLE_JWT['ACCESS_TOKEN_LIFETIME']
        # store this so that the browser can do silent refreshes
        data['expiry'] = int(expiry.timestamp() * 1000)
        return data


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
