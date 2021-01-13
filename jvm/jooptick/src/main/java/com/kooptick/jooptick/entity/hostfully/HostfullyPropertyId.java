package com.kooptick.jooptick.entity.hostfully;

import com.kooptick.jooptick.entity.HasId.ComparableById;

public record HostfullyPropertyId(String value)
    implements ComparableById<String, HostfullyPropertyId> {
  @Override
  public String id() {
    return value;
  }
}
