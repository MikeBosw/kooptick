package com.kooptick.jooptick.entity.hostfully;

import com.kooptick.jooptick.entity.HasId.ComparableById;
import java.util.UUID;

public record HostfullyOwnerId(UUID value) implements ComparableById<UUID, HostfullyOwnerId> {

  public HostfullyOwnerId(String value) {
    this(UUID.fromString(value));
  }

  @Override
  public UUID id() {
    return value;
  }
}
