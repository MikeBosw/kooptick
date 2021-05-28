package com.kooptick.jooptick.entity.email;

import com.kooptick.jooptick.entity.HasId;
import java.util.UUID;

public record InvoiceEmailId(UUID value) implements HasId.ComparableById<UUID, InvoiceEmailId> {
  @Override
  public UUID id() {
    return value;
  }
}
