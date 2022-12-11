package com.kooptick.jooptick.entity.hostfully;

import java.util.AbstractCollection;
import java.util.Collection;
import java.util.Optional;
import javax.annotation.Nullable;

public record HostfullySummary(
    int ownersLoaded,
    @Nullable Integer propertiesToFetch,
    int propertiesFetched,
    @Nullable Integer bookingsToCreate,
    @Nullable Integer propertiesWithFailedBookings) {

  public HostfullySummary(Optional<HostfullyImpBlob> blob) {
    this(
        countOwnersFetched(blob),
        countPropertiesToFetch(blob),
        countPropertiesFetched(blob),
        countBookingsToCreate(blob),
        countPropertiesWithFailedBookings(blob));
  }

  @Nullable
  private static Integer countBookingsToCreate(Optional<HostfullyImpBlob> blob) {
    if (blob.isEmpty()) {
      return null;
    }
    Optional<Integer> count =
        blob.get()
            .properties()
            .flatMap(
                p -> p.stream().map(r -> r.orders().orElseNoOrders().size()).reduce(Integer::sum));
    return count.orElse(null);
  }

  private static int countPropertiesFetched(Optional<HostfullyImpBlob> blob) {
    return blob.flatMap(HostfullyImpBlob::properties)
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
  private static Integer countPropertiesToFetch(Optional<HostfullyImpBlob> blob) {
    return blob.flatMap(HostfullyImpBlob::properties).map(Collection::size).orElse(null);
  }

  private static int countOwnersFetched(Optional<HostfullyImpBlob> blob) {
    return blob.flatMap(b -> b.owners().map(AbstractCollection::size)).orElse(0);
  }

  @Nullable
  private static Integer countPropertiesWithFailedBookings(Optional<HostfullyImpBlob> blob) {
    return blob.flatMap(HostfullyImpBlob::properties)
        .map(properties -> (int) properties.stream().filter(p -> p.leads().unavailable()).count())
        .orElse(null);
  }
}
