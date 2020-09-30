function (user, context, callback) {
  const namespace = "https://hasura.io/jwt/claims";
  const role = user.email === 'mb@kooptick.com' ? 'admin' : 'kooptian';
  context.accessToken[namespace] =
      {
        'x-hasura-default-role': role,
        // do some custom logic to decide allowed roles
        'x-hasura-allowed-roles': [role],
        'x-hasura-user-id': user.email
      };
  callback(null, user, context);
}