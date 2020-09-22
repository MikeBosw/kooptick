package com.kooptick.jooptick.entity.hostfully;

import com.google.common.collect.ImmutableList;
import com.google.gson.JsonObject;
import java.util.Optional;

public record HostfullyProperty(
    JsonObject blob,
    Optional<HostfullyOwner> owner,
    Optional<ImmutableList<HostfullyLead>> leads,
    Optional<ImmutableList<HostfullyOrder>> orders) {
  public HostfullyPropertyId getId() {
    return new HostfullyPropertyId(blob.get("uid").getAsString());
  }
}
