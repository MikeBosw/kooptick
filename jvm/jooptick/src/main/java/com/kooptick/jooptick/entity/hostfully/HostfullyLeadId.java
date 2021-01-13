package com.kooptick.jooptick.entity.hostfully;

import com.kooptick.jooptick.entity.HasId.ComparableById;

public record HostfullyLeadId(String value) implements ComparableById<String, HostfullyLeadId> {
  @Override
  public String id() {
    return value;
  }
}
