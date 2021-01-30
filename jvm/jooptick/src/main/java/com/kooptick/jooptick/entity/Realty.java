package com.kooptick.jooptick.entity;

import static com.google.common.base.Preconditions.checkArgument;

import java.time.ZoneId;
import java.util.Optional;
import java.util.UUID;

public record Realty(
    UUID id,
    String name,
    StreetAddress address,
    Optional<Client> client,
    Optional<ZoneId> timeZoneId,
    Optional<Integer> cleaningFeeCents,
    boolean disabledByVendor) {
  @Override
  public String toString() {
    return "%s[%s]".formatted(getClass().getSimpleName(), id);
  }

  public Realty withName(String name) {
    return new Realty(id, name, address, client, timeZoneId, cleaningFeeCents, disabledByVendor);
  }

  public Realty cloneWithId(UUID id) {
    checkArgument(!id.equals(this.id), "clone must have new id");
    return new Realty(id, name, address, client, timeZoneId, cleaningFeeCents, disabledByVendor);
  }
}
