package com.kooptick.jooptick.entity.hostfully;

import com.kooptick.jooptick.entity.HasId.ComparableById;
import java.util.UUID;

public record HostfullyLeadId(UUID value) implements ComparableById<UUID, HostfullyLeadId> {
  public HostfullyLeadId(String value) {
    this(UUID.fromString(value));
  }

  @Override
  public UUID id() {
    return value;
  }
}
