package com.kooptick.fick.bootstrap;

import com.kooptick.fick.entity.User;
import javax.inject.Inject;
import javax.ws.rs.container.ContainerRequestContext;
import org.glassfish.hk2.api.Factory;

/** Allows us to inject {@code @Context User user} into HTTP endpoint methods. */
final class UserProvider implements Factory<User> {

  private final ContainerRequestContext context;

  @Inject
  UserProvider(ContainerRequestContext context) {
    this.context = context;
  }

  @Override
  public User provide() {
    return (User) context.getProperty("user");
  }

  @Override
  public void dispose(User instance) {}
}
