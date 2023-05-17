package com.kooptick.jooptick.entity;

import com.kooptick.jooptick.entity.stripe.StripeCustomer;
import com.loopathena.scaffold.entity.User;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.util.Optional;
import java.util.UUID;
import org.jdbi.v3.core.mapper.reflect.ColumnName;
import org.jdbi.v3.core.mapper.reflect.JdbiConstructor;

@RecordBuilder
public record Kooptian(
    UUID id,
    String username,
    String role,
    Optional<String> usernameOfClonee,
    boolean enabled,
    Optional<StripeCustomer> stripeCustomer,
    boolean waitlisted)
    implements HasId<UUID>, KooptianOrNot, User {

  @SuppressWarnings("BooleanParameter")
  @JdbiConstructor
  public Kooptian(
      UUID id,
      String username,
      String role,
      boolean enabled,
      Optional<String> usernameOfClonee,
      @ColumnName("stripe_customer_id") Optional<String> stripeCustomerId,
      boolean waitlisted) {
    this(
        id,
        username,
        role,
        usernameOfClonee,
        enabled,
        stripeCustomerId.map(StripeCustomer::new),
        waitlisted);
  }

  public Kooptian(UUID id, String username, String role) {
    this(id, username, role, Optional.empty(), true, Optional.empty(), false);
  }

  @Override
  public String toString() {
    return "Kooptian \"%s\"".formatted(username);
  }

  /**
   * Returns whether this Kooptian's account is enabled.
   *
   * <p><b>Warning: make sure you have the latest Kooptian instance from the DB.</b>
   */
  @Override
  public boolean enabled() {
    return enabled;
  }

  /**
   * Returns the Stripe customer id associated with this Kooptian.
   *
   * <p><b>Warning: make sure you have the latest Kooptian instance from the DB.</b>
   */
  @Override
  public Optional<StripeCustomer> stripeCustomer() {
    return stripeCustomer;
  }

  @Override
  public boolean isNobody() {
    return false;
  }
}
