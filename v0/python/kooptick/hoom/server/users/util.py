import os

from users.models import User
from users.serializers import UserDefaultSerializer

FICK = 'FICK'

SERVICE_ID_BY_USERNAME = {'fick@kooptick.com': FICK}


def create_service_account(username: str):
    """
    Creates a service account if the username is the username of a real service
    account and doesn't exist. If the service account already exists, does
    nothing. If no service account exists with the given username, raises
    ValueError.

    :param username: The username of the service account.
    """
    created = User.objects.filter(username=username).exists()
    if created:
        return
    service_id = SERVICE_ID_BY_USERNAME[username]
    if not service_id:
        raise ValueError('not a real service account: %s' % username)
    superuser = User.objects.create_superuser(username=username,
                                              email=username,
                                              display_name=username,
                                              password=os.getenv(f'SERVICE_ACCOUNT_PASSWORD_{service_id}'))
    superuser.save()


def jwt_with_user_info_response_handler(token, user=None, request=None):
    return {'token': token, 'user': UserDefaultSerializer(user, context={'request': request}).data}
