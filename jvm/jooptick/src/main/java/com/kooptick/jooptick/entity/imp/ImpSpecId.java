package com.kooptick.jooptick.entity.imp;

import com.kooptick.jooptick.entity.HasId;
import java.util.UUID;

public record ImpSpecId(UUID value) implements HasId.ComparableById<UUID, ImpSpecId> {
  @Override
  public UUID id() {
    return value;
  }
}
