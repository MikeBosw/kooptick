package com.kooptick.jooptick.entity.integration;

import com.kooptick.jooptick.entity.HasId;
import java.util.UUID;

public record ImportRequestId(UUID value) implements HasId.ComparableById<UUID, ImportRequestId> {
  @Override
  public UUID id() {
    return value;
  }
}
