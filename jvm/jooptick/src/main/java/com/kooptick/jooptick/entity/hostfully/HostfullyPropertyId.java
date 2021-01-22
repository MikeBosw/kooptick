package com.kooptick.jooptick.entity.hostfully;

import com.kooptick.jooptick.entity.HasId.ComparableById;
import java.util.UUID;

public record HostfullyPropertyId(UUID value) implements ComparableById<UUID, HostfullyPropertyId> {
  public HostfullyPropertyId(String value) {
    this(UUID.fromString(value));
  }

  @Override
  public UUID id() {
    return value;
  }
}
