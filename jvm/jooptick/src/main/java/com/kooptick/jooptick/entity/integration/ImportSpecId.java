package com.kooptick.jooptick.entity.integration;

import com.kooptick.jooptick.entity.HasId;
import java.util.UUID;

public record ImportSpecId(UUID value) implements HasId.ComparableById<UUID, ImportSpecId> {
  @Override
  public UUID id() {
    return value;
  }
}
