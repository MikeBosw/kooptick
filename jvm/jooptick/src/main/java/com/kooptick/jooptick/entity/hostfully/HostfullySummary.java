package com.kooptick.jooptick.entity.hostfully;

import java.util.AbstractCollection;
import java.util.Collection;
import java.util.Optional;
import javax.annotation.Nullable;

public record HostfullySummary(
    int ownersLoaded,
    @Nullable Integer propertiesToFetch,
    int propertiesFetched,
    @Nullable Integer bookingsToCreate) {

  public HostfullySummary(Optional<HostfullyImportBlob> blob) {
    this(
        countOwnersFetched(blob),
        countPropertiesToFetch(blob),
        countPropertiesFetched(blob),
        countBookingsToCreate(blob));
  }

  @Nullable
  private static Integer countBookingsToCreate(Optional<HostfullyImportBlob> blob) {
    if (blob.isEmpty()) {
      return null;
    }
    Optional<Integer> count =
        blob.get()
            .properties()
            .flatMap(
                p ->
                    p.stream()
                        .map(r -> r.orders().map(Collection::size))
                        .reduce((a, b) -> a.flatMap(x -> b.map(y -> x + y)))
                        .orElse(Optional.empty()));
    return count.orElse(null);
  }

  private static int countPropertiesFetched(Optional<HostfullyImportBlob> blob) {
    return blob.flatMap(HostfullyImportBlob::properties)
        .map(
            p ->
                p.stream()
                    .filter(
                        r ->
                            r.leads().isPresent()
                                && r.orders().isPresent()
                                && r.owner().isPresent())
                    .count())
        .orElse(0L)
        .intValue();
  }

  @Nullable
  private static Integer countPropertiesToFetch(Optional<HostfullyImportBlob> blob) {
    return blob.flatMap(HostfullyImportBlob::properties).map(Collection::size).orElse(null);
  }

  private static int countOwnersFetched(Optional<HostfullyImportBlob> blob) {
    return blob.flatMap(b -> b.owners().map(AbstractCollection::size)).orElse(0);
  }
}
