package com.kooptick.jooptick.entity.hostfully;

import java.util.AbstractCollection;
import java.util.Optional;
import javax.annotation.Nonnull;
import javax.annotation.Nullable;

public record HostfullySummary(
    int ownersLoaded,
    @Nullable Integer propertiesToFetch,
    @Deprecated int propertiesFetched,
    @Nullable Integer bookingsToCreate,
    @Nullable Integer propertiesWithFailedBookings,
    @Nullable Integer propertiesFullyImported,
    @Nullable Integer propertiesWithBlob,
    @Nullable Integer propertiesWithOwner,
    @Nullable Integer propertiesWithBookingDates,
    @Nullable Integer propertiesWithBookingDollars,
    @Nullable Boolean gotAgency) {

  public HostfullySummary(Optional<HostfullyImpBlob> blob) {
    this(
        countOwnersFetched(blob),
        countPropertiesToFetch(blob),
        countPropertiesFullyImported(blob),
        countBookingsToCreate(blob),
        countPropertiesWithFailedBookings(blob),
        countPropertiesFullyImported(blob),
        countPropertiesWithBlob(blob),
        countPropertiesWithOwner(blob),
        countPropertiesWithBookingDates(blob),
        countPropertiesWithBookingDollars(blob),
        blob.flatMap(HostfullyImpBlob::agency).isPresent());
  }

  private static Integer countPropertiesWithBookingDollars(Optional<HostfullyImpBlob> blob) {
    return blob.flatMap(
            b ->
                b.properties()
                    .map(
                        p -> p.stream().filter(r -> r.isActive() && r.orders().isPresent()).count())
                    .map(Long::intValue))
        .orElse(null);
  }

  private static Integer countPropertiesWithBookingDates(Optional<HostfullyImpBlob> blob) {
    return blob.flatMap(
            b ->
                b.properties()
                    .map(p -> p.stream().filter(r -> r.isActive() && r.leads().isPresent()).count())
                    .map(Long::intValue))
        .orElse(null);
  }

  private static Integer countPropertiesWithOwner(Optional<HostfullyImpBlob> blob) {
    return blob.flatMap(
            b ->
                b.properties()
                    .map(p -> p.stream().filter(r -> r.isActive() && r.owner().isPresent()).count())
                    .map(Long::intValue))
        .orElse(null);
  }

  private static Integer countPropertiesWithBlob(Optional<HostfullyImpBlob> blob) {
    return blob.flatMap(
            b ->
                b.properties()
                    .map(p -> p.stream().filter(r -> r.blob().isPresent()).count())
                    .map(Long::intValue))
        .orElse(null);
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

  private static int countPropertiesFullyImported(Optional<HostfullyImpBlob> blob) {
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
    return blob.flatMap(HostfullyImpBlob::properties)
        .map(properties -> (int) properties.stream().filter(HostfullyProperty::isActive).count())
        .orElse(null);
  }

  private static int countOwnersFetched(Optional<HostfullyImpBlob> blob) {
    return blob.flatMap(b -> b.owners().map(AbstractCollection::size)).orElse(0);
  }

  @Nullable
  private static Integer countPropertiesWithFailedBookings(Optional<HostfullyImpBlob> blob) {
    return blob.flatMap(HostfullyImpBlob::properties)
        .map(properties -> (int) properties.stream().filter(p -> p.leads().didFail()).count())
        .orElse(null);
  }

  /** Poorly named. Use {@link #propertiesFullyImported()} instead. */
  @Override
  @Deprecated
  public int propertiesFetched() {
    return propertiesFetched;
  }

  @Override
  @Nonnull
  @SuppressWarnings("unused")
  public Integer propertiesFullyImported() {
    return propertiesFullyImported == null ? propertiesFetched : propertiesFullyImported;
  }
}
