package com.kooptick.jooptick.entity.hostfully;

import com.google.common.collect.ImmutableList;
import java.util.Optional;

public record HostfullyImportBlob(
    Optional<HostfullyAgency> agency, Optional<ImmutableList<HostfullyProperty>> properties) {

  public HostfullyImportBlob withAgency(HostfullyAgency agency) {
    return new HostfullyImportBlob(Optional.of(agency), properties);
  }

  public HostfullyImportBlob withProperties(ImmutableList<HostfullyProperty> properties) {
    return new HostfullyImportBlob(agency, Optional.of(properties));
  }
}
