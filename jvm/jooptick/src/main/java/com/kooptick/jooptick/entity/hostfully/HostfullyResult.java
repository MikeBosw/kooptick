package com.kooptick.jooptick.entity.hostfully;

public interface HostfullyResult {
  default boolean isPresent() {
    return !(this instanceof Unfetched || this instanceof Unavailable);
  }

  default boolean needsFetch() {
    return this instanceof Unfetched;
  }

  default boolean unavailable() {
    return this instanceof Unavailable;
  }

  enum Unavailable implements HostfullyLeadsResult, HostfullyOrdersResult, HostfullyResult {
    INSTANCE
  }

  enum Unfetched implements HostfullyLeadsResult, HostfullyOrdersResult, HostfullyResult {
    INSTANCE
  }
}
