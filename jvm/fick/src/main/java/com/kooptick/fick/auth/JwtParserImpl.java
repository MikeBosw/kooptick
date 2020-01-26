package com.kooptick.fick.auth;

import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.flogger.FluentLogger;
import com.kooptick.fick.auth.key.KeyUsage;
import com.kooptick.fick.auth.key.Keychain;
import com.kooptick.fick.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class JwtParserImpl implements JwtParser {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Keychain keychain;

  @Inject
  JwtParserImpl(Keychain keychain) {
    this.keychain = keychain;
  }

  public interface HasFoo<F> {}

  public static class FooImpl implements HasFoo<String> {}

  <T extends HasFoo<?>> T getIt() {
    return (T) (new FooImpl());
  }

  @Override
  public Optional<JwtInfo> decode(String jwt) {
    Claims result;
    try {
      result =
          Jwts.parser()
              .setSigningKey(keychain.getKey(KeyUsage.HOOM_JWT_VERIFICATION))
              .parseClaimsJws(jwt)
              .getBody();
    } catch (ExpiredJwtException e) {
      return Optional.empty();
    } catch (JwtException | IllegalArgumentException e) {
      logger.atSevere().withCause(e).log("invalid JWT: %s", jwt);
      return Optional.empty();
    }
    Map hoomClaims = result.get("https://hoom.kooptick.com/api/v1/token/", Map.class);
    String userId = (String) hoomClaims.get("x-hoom-user-id");
    String username = (String) hoomClaims.get("x-hoom-username");
    @SuppressWarnings("unchecked")
    List<String> roles = (List<String>) hoomClaims.get("x-hoom-roles");
    return Optional.of(
        JwtInfo.builder()
            .roles(
                roles
                    .stream()
                    .map(String::toUpperCase)
                    .map(Role::valueOf)
                    .collect(toImmutableSet()))
            .user(User.builder().id(userId).username(username).build())
            .expiration(result.getExpiration().toInstant())
            .build());
  }
}
