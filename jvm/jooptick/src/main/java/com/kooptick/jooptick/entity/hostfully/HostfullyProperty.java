package com.kooptick.jooptick.entity.hostfully;

import com.google.common.collect.ImmutableList;
import com.google.gson.JsonObject;
import java.util.Optional;

public record HostfullyProperty(
    HostfullyPropertyId id,
    Optional<JsonObject> blob,
    Optional<HostfullyOwner> owner,
    Optional<ImmutableList<HostfullyLead>> leads,
    Optional<ImmutableList<HostfullyOrder>> orders) {
  public HostfullyProperty(HostfullyPropertyId id) {
    this(id, Optional.empty(), Optional.empty(), Optional.empty(), Optional.empty());
  }
}
