package com.kooptick.jooptick.entity.hostfully;

import java.util.AbstractCollection;
import java.util.Collection;
import java.util.Optional;
import javax.annotation.Nullable;

public record HostfullySummary(
    int ownersLoaded, @Nullable Integer propertiesToLoad, int propertiesLoaded) {

  public HostfullySummary(Optional<HostfullyImportBlob> blob) {
    this(countOwnersLoaded(blob), countPropertiesToLoad(blob), countPropertiesLoaded(blob));
  }

  private static int countPropertiesLoaded(Optional<HostfullyImportBlob> blob) {
    return blob.flatMap(HostfullyImportBlob::properties)
        .map(p -> p.stream().filter(r -> r.leads().isPresent() && r.orders().isPresent()).count())
        .orElse(0L)
        .intValue();
  }

  private static Integer countPropertiesToLoad(Optional<HostfullyImportBlob> blob) {
    return blob.flatMap(HostfullyImportBlob::properties).map(Collection::size).orElse(null);
  }

  private static int countOwnersLoaded(Optional<HostfullyImportBlob> blob) {
    return blob.flatMap(b -> b.owners().map(AbstractCollection::size)).orElse(0);
  }
}
