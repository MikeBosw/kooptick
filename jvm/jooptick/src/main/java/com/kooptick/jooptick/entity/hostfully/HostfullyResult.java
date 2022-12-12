package com.kooptick.jooptick.entity.hostfully;

public interface HostfullyResult {
  default boolean isPresent() {
    return !(this instanceof Unfetched || this instanceof Unsuccessful);
  }

  default boolean notYetFetched() {
    return this instanceof Unfetched;
  }

  default boolean didFail() {
    return this instanceof Unsuccessful;
  }

  enum Unsuccessful
      implements HostfullyLeadsResult, HostfullyOrdersResult, HostfullyResult, Sentinel {
    UNAVAILABLE
  }

  enum Unfetched implements HostfullyLeadsResult, HostfullyOrdersResult, HostfullyResult, Sentinel {
    UNFETCHED
  }

  sealed interface Sentinel extends HostfullyLeadsResult, HostfullyOrdersResult
      permits Unsuccessful, Unfetched {}
}
