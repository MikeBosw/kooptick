package com.kooptick.jooptick.entity.hostfully;

import com.kooptick.jooptick.entity.HasId.ComparableById;
import java.util.UUID;

public record HostfullyOrderId(UUID value) implements ComparableById<UUID, HostfullyOrderId> {
  public HostfullyOrderId(String value) {
    this(UUID.fromString(value));
  }

  @Override
  public UUID id() {
    return value;
  }
}
