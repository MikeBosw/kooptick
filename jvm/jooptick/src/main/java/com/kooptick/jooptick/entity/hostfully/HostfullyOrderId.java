package com.kooptick.jooptick.entity.hostfully;

import com.kooptick.jooptick.entity.HasId.ComparableById;

public record HostfullyOrderId(String value) implements ComparableById<String, HostfullyOrderId> {
  @Override
  public String id() {
    return value;
  }
}
