from rest_framework import serializers
from rest_framework_jwt.settings import api_settings

from .models import User

DEFAULT_FIELDS = (
    'username',
    'email',
    'phone_number',
    'first_name',
    'last_name',
    'gender',
)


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
        fields = DEFAULT_FIELDS + ('token', 'username', 'password')

    token = serializers.SerializerMethodField()
    password = serializers.CharField(write_only=True)

    def get_token(self, obj):
        jwt_payload_handler = api_settings.JWT_PAYLOAD_HANDLER
        jwt_encode_handler = api_settings.JWT_ENCODE_HANDLER

        payload = jwt_payload_handler(obj)
        token = jwt_encode_handler(payload)
        return token

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        instance = self.Meta.model(**validated_data)
        if password is not None:
            instance.set_password(password)
        instance.save()
        return instance
