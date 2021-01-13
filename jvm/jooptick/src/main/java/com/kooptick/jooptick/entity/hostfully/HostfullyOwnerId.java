package com.kooptick.jooptick.entity.hostfully;

import com.kooptick.jooptick.entity.HasId.ComparableById;

public record HostfullyOwnerId(String value) implements ComparableById<String, HostfullyOwnerId> {
  @Override
  public String id() {
    return value;
  }
}
