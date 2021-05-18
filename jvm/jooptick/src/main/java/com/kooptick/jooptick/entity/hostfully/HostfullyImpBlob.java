package com.kooptick.jooptick.entity.hostfully;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import com.google.common.collect.ImmutableSortedSet;
import com.kooptick.jooptick.entity.HasId;
import java.util.Optional;

public record HostfullyImpBlob(
    Optional<HostfullyAgency> agency,
    Optional<ImmutableList<HostfullyProperty>> properties,
    Optional<ImmutableSet<HostfullyOwner>> owners) {

  public HostfullyImpBlob {
    // sort everything so that it serializes / deserializes the same way
    properties = properties.map(p -> ImmutableList.sortedCopyOf(HasId::compare, p));
    owners = owners.map(o -> ImmutableSortedSet.copyOf(HasId::compare, o));
  }

  public HostfullyImpBlob withAgency(HostfullyAgency agency) {
    return new HostfullyImpBlob(Optional.of(agency), properties, owners);
  }

  public HostfullyImpBlob withProperties(ImmutableList<HostfullyProperty> properties) {
    return new HostfullyImpBlob(agency, Optional.of(properties), owners);
  }

  public HostfullyImpBlob withOwners(ImmutableSet<HostfullyOwner> owners) {
    return new HostfullyImpBlob(agency, properties, Optional.of(owners));
  }
}
