from users.serializers import UserDefaultSerializer


def jwt_with_user_info_response_handler(token, user=None, request=None):
    return {
        'token': token,
        'user': UserDefaultSerializer(user, context={
            'request': request
        }).data
    }
