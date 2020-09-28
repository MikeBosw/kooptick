package com.kooptick.jooptick.entity.hostfully;

import com.google.common.collect.ImmutableList;
import java.util.Optional;

public record ImportBlobHostfully(
    Optional<HostfullyAgency> agency, Optional<ImmutableList<HostfullyProperty>> properties) {

  public ImportBlobHostfully withAgency(HostfullyAgency agency) {
    return new ImportBlobHostfully(Optional.of(agency), properties);
  }

  public ImportBlobHostfully withProperties(ImmutableList<HostfullyProperty> properties) {
    return new ImportBlobHostfully(agency, Optional.of(properties));
  }
}
