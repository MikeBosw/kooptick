package com.kooptick.jooptick.entity.hostfully;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import com.google.common.collect.ImmutableSortedSet;
import com.kooptick.jooptick.entity.HasId;
import java.util.Optional;

public record HostfullyImportBlob(
    Optional<HostfullyAgency> agency,
    Optional<ImmutableList<HostfullyProperty>> properties,
    Optional<ImmutableSet<HostfullyOwner>> owners) {

  public HostfullyImportBlob {
    this.agency = agency;
    // sort everything so that it serializes / deserializes the same way
    this.properties = properties.map(p -> ImmutableList.sortedCopyOf(HasId::compare, p));
    this.owners = owners.map(o -> ImmutableSortedSet.copyOf(HasId::compare, o));
  }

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
