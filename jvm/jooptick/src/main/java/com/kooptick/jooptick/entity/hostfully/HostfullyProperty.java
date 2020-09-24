package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.ImmutableList;
import com.google.gson.JsonObject;
import java.util.Optional;

public record HostfullyProperty(
    HostfullyPropertyId id,
    Optional<JsonObject> blob,
    Optional<HostfullyOwnerOrNobody> owner,
    Optional<ImmutableList<HostfullyLead>> leads,
    Optional<ImmutableList<HostfullyOrder>> orders) {

  public HostfullyProperty {
    checkArgument(blob.isEmpty() || blob.get().has("name"));
  }

  public HostfullyProperty(HostfullyPropertyId id) {
    this(id, Optional.empty(), Optional.empty(), Optional.empty(), Optional.empty());
  }

  public HostfullyProperty withBlob(JsonObject blob) {
    checkArgument(blob.get("uid").getAsString().equals(id.value()));
    return new HostfullyProperty(id, Optional.of(blob), owner, leads, orders);
  }

  public HostfullyProperty withLeads(ImmutableList<HostfullyLead> leads) {
    return new HostfullyProperty(id, blob, owner, Optional.of(leads), orders);
  }

  public HostfullyProperty withOrders(ImmutableList<HostfullyOrder> orders) {
    return new HostfullyProperty(id, blob, owner, leads, Optional.of(orders));
  }

  public HostfullyProperty withOwner(HostfullyOwnerOrNobody owner) {
    return new HostfullyProperty(id, blob, Optional.of(owner), leads, orders);
  }

  @Override
  public String toString() {
    return "%s[%s]".formatted(getClass().getSimpleName(), id.value());
  }
}
