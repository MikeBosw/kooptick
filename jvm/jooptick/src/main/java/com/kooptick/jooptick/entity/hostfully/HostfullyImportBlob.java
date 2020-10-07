package com.kooptick.jooptick.entity.hostfully;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import java.util.Optional;

public record HostfullyImportBlob(
    Optional<HostfullyAgency> agency, Optional<ImmutableList<HostfullyProperty>> properties, Optional<ImmutableSet<HostfullyOwner>> owners) {

  public HostfullyImportBlob withAgency(HostfullyAgency agency) {
    return new HostfullyImportBlob(Optional.of(agency), properties, owners);
  }

  public HostfullyImportBlob withProperties(ImmutableList<HostfullyProperty> properties) {
    return new HostfullyImportBlob(agency, Optional.of(properties), owners);
  }

  public HostfullyImportBlob withOwners(ImmutableSet<HostfullyOwner> owners) {
    return new HostfullyImportBlob(agency, properties, Optional.of(owners));
  }
}
