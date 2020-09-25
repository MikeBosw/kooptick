package com.kooptick.jooptick.hostfully;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.common.error.HumanReadableException;
import com.kooptick.jooptick.common.error.MichaelException;
import com.kooptick.jooptick.common.error.RateLimitException;
import com.kooptick.jooptick.common.json.Json;
import com.kooptick.jooptick.entity.TimeZoneResult;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwner;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwnerOrNobody;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;
import com.kooptick.jooptick.entity.hostfully.HostfullyPropertyId;
import com.kooptick.jooptick.geo.TimeZoneService;
import com.kooptick.jooptick.hostfully.entity.ImportBlobHostfully;
import com.kooptick.jooptick.integration.IntegrationStepper;
import com.kooptick.jooptick.integration.entity.ImportStatus;
import com.kooptick.jooptick.integration.entity.ImportSuccess;
import com.kooptick.jooptick.integration.entity.ImportTask;
import com.kooptick.jooptick.notify.admin.AdminNotifier;
import com.kooptick.jooptick.notify.admin.entity.NotificationKey;
import java.time.ZoneId;
import java.util.Optional;
import java.util.TimeZone;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class HostfullyIntegrationStepper implements IntegrationStepper {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final HostfullyClient hostfully;
  private final HostfullyBlobNormalizer normalizer;
  private final AdminNotifier adminNotifier;
  private final TimeZoneService timeZoneService;

  @Inject
  HostfullyIntegrationStepper(
      HostfullyClient hostfully,
      HostfullyBlobNormalizer normalizer,
      AdminNotifier adminNotifier,
      TimeZoneService timeZoneService) {
    this.hostfully = hostfully;
    this.normalizer = normalizer;
    this.adminNotifier = adminNotifier;
    this.timeZoneService = timeZoneService;
  }

  private static ImmutableList<HostfullyProperty> propertiesWithUpdate(
      ImportTask task, HostfullyProperty propertyUpdated) {
    var propertyById =
        toPropertyById(
            task.importState().blobFromHostfully().orElseThrow().properties().orElseThrow());
    checkArgument(propertyById.containsKey(propertyUpdated.id()));
    var result =
        propertyById.entrySet().stream()
            .map(e -> e.getKey().equals(propertyUpdated.id()) ? propertyUpdated : e.getValue())
            .collect(toImmutableList());
    assert result.stream()
        .map(HostfullyProperty::id)
        .collect(toImmutableSet())
        .equals(
            task.importState().blobFromHostfully().orElseThrow().properties().orElseThrow().stream()
                .map(HostfullyProperty::id)
                .collect(toImmutableSet()));
    return result;
  }

  private static ImmutableMap<HostfullyPropertyId, HostfullyProperty> toPropertyById(
      ImmutableList<HostfullyProperty> properties) {
    var propertyByIdBuilder = ImmutableMap.<HostfullyPropertyId, HostfullyProperty>builder();
    for (var property : properties) {
      propertyByIdBuilder.put(property.id(), property);
    }
    return propertyByIdBuilder.build();
  }

  private static ImportTask taskWithPropertyUpdated(
      ImportTask task, HostfullyProperty propertyUpdated) {
    ImportBlobHostfully hostfullyBlobUpdated =
        task.importState()
            .blobFromHostfully()
            .orElseThrow()
            .withProperties(propertiesWithUpdate(task, propertyUpdated));
    return task.withImportState(task.importState().withBlobFromHostfully(hostfullyBlobUpdated));
  }

  @Override
  public Vendor vendor() {
    return Vendor.HOSTFULLY;
  }

  @SuppressWarnings("OptionalIsPresent")
  @Override
  public IntegrationStep getNextStep(ImportTask task) {
    checkArgument(task.importState().status() != ImportStatus.TERMINATED);
    checkArgument(
        task.taskAvailability() != ImportTask.Availability.AVAILABLE,
        "cannot proceed with an integration that nobody has claimed");
    var hostfullyBlobMaybe = task.importState().blobFromHostfully();
    if (hostfullyBlobMaybe.flatMap(ImportBlobHostfully::agency).isEmpty()) {
      return () -> initHostfullyAgency(task);
    }
    var hostfullyBlob = hostfullyBlobMaybe.get();
    if (hostfullyBlob.properties().isEmpty()) {
      return () -> initHostfullyPropertyUids(task);
    }
    var hostfullyProperties = hostfullyBlob.properties().get();
    var propertyWithoutOwner =
        hostfullyProperties.stream().filter(p -> p.owner().isEmpty()).findAny();
    if (propertyWithoutOwner.isPresent()) {
      return () -> initOwner(task, propertyWithoutOwner.get());
    }
    var propertyWithoutBlob =
        hostfullyProperties.stream().filter(p -> p.blob().isEmpty()).findAny();
    if (propertyWithoutBlob.isPresent()) {
      return () -> initHostfullyPropertyBlob(task, propertyWithoutBlob.get());
    }
    var propertyWithoutTimeZone =
        hostfullyProperties.stream().filter(p -> p.timeZone().isEmpty()).findAny();
    if (propertyWithoutTimeZone.isPresent()) {
      return () -> initTimeZone(task, propertyWithoutTimeZone.get());
    }
    var propertyWithoutLeads =
        hostfullyProperties.stream().filter(p -> p.leads().isEmpty()).findAny();
    if (propertyWithoutLeads.isPresent()) {
      return () -> initLeads(task, propertyWithoutLeads.get());
    }
    var propertyWithoutOrders =
        hostfullyProperties.stream().filter(p -> p.orders().isEmpty()).findAny();
    if (propertyWithoutOrders.isPresent()) {
      return () -> initOrders(task, propertyWithoutOrders.get());
    }
    return () -> complete(task);
  }

  private ImportTask complete(ImportTask task) {
    normalizer.migrate(
        task.request().kooptian(), task.importState().blobFromHostfully().orElseThrow());
    return task.withImportState(
        task.importState().withStatus(ImportSuccess.SUCCESS, ImportStatus.TERMINATED));
  }

  ImportTask initOwner(ImportTask task, HostfullyProperty propertyWithoutOwner)
      throws RateLimitException {
    logger.atFine().log(
        "initializing Hostfully owner for %s, property %s", task.request(), propertyWithoutOwner);
    Optional<HostfullyOwner> owner;
    try {
      owner = hostfully.withCredentials(task).getOwner(propertyWithoutOwner);
    } catch (WrongNumberOfOwnersException e) {
      throw new MichaelException(
          new NotificationKey(
              "could not determine owner of one or more property for %s"
                  .formatted(e.getKooptian())),
          "task:\n%s\nproperty:\n%s\nowners found:\n%s"
              .formatted(task, e.getProperty(), e.getOwners()));
    }
    return taskWithPropertyUpdated(
        task, propertyWithoutOwner.withOwner(new HostfullyOwnerOrNobody(owner)));
  }

  ImportTask initTimeZone(ImportTask task, HostfullyProperty property) {
    var timeZoneId = getTimeZoneId(property);
    if (timeZoneId.isEmpty()) {
      adminNotifier.tell(
          new NotificationKey(
              "could not determine time zone for %s's property"
                  .formatted(task.request().kooptian())),
          "" + property,
          property.blob());
    }
    return taskWithPropertyUpdated(task, property.withTimeZone(new TimeZoneResult(timeZoneId)));
  }

  ImportTask initOrders(ImportTask task, HostfullyProperty propertyWithoutOrders)
      throws RateLimitException {
    logger.atFine().log(
        "initializing Hostfully property orders for %s, property %s",
        task.request(), propertyWithoutOrders);
    var orders = hostfully.withCredentials(task).getOrders(propertyWithoutOrders);
    return taskWithPropertyUpdated(task, propertyWithoutOrders.withOrders(orders));
  }

  ImportTask initLeads(ImportTask task, HostfullyProperty propertyWithoutLeads)
      throws RateLimitException {
    logger.atFine().log(
        "initializing Hostfully property leads for %s, property %s",
        task.request(), propertyWithoutLeads);
    var leads = hostfully.withCredentials(task).getLeads(propertyWithoutLeads);
    return taskWithPropertyUpdated(task, propertyWithoutLeads.withLeads(leads));
  }

  private ImportTask initHostfullyPropertyBlob(ImportTask task, HostfullyProperty propertyUnblobbed)
      throws RateLimitException {
    logger.atFine().log(
        "initializing Hostfully property blob for %s, property %s",
        task.request(), propertyUnblobbed);
    var propertyWithBlob = hostfully.withCredentials(task).getPropertyWithBlob(propertyUnblobbed);
    return taskWithPropertyUpdated(task, propertyWithBlob);
  }

  ImportTask initHostfullyPropertyUids(ImportTask task) throws RateLimitException {
    checkArgument(
        task.importState().blobFromHostfully().isPresent()
            && task.importState().blobFromHostfully().get().agency().isPresent()
            && task.importState().blobFromHostfully().get().properties().isEmpty());
    logger.atFine().log("initializing Hostfully property UIDs for %s", task.request());
    var properties =
        hostfully
            .withCredentials(task)
            .getProperties(
                task.importState()
                    .blobFromHostfully()
                    .flatMap(ImportBlobHostfully::agency)
                    .orElseThrow());
    if (properties.isEmpty()) {
      throw new HumanReadableException(
          "This Hostfully account does not have any properties.", task.toString());
    }
    var hostfullyBlobUpdated =
        task.importState().blobFromHostfully().orElseThrow().withProperties(properties);
    return task.withImportState(task.importState().withBlobFromHostfully(hostfullyBlobUpdated));
  }

  ImportTask initHostfullyAgency(ImportTask task) throws RateLimitException {
    checkArgument(
        task.importState().blobFromHostfully().map(b -> b.agency().isEmpty()).orElse(true));
    logger.atFine().log("initializing Hostfully agency for %s", task.request());
    var agency = hostfully.withCredentials(task).getAgency();
    var blobUpdated =
        task.importState()
            .blobFromHostfully()
            .map(b -> b.withAgency(agency))
            .orElse(new ImportBlobHostfully(Optional.of(agency), Optional.empty()));
    return task.withImportState(task.importState().withBlobFromHostfully(blobUpdated));
  }

  private Optional<ZoneId> getTimeZoneId(HostfullyProperty property) {
    var latStr = Json.getString(property.blob().orElseThrow(), "latitude");
    var lngStr = Json.getString(property.blob().orElseThrow(), "longitude");
    if (latStr.isEmpty() || lngStr.isEmpty()) {
      logger.atSevere().log(
          "%s is missing a latitude and/or longitude: (%s, %s)", property, latStr, lngStr);
      return Optional.empty();
    }
    double lat, lng;
    try {
      lat = Double.parseDouble(latStr.get());
      lng = Double.parseDouble(lngStr.get());
    } catch (RuntimeException e) {
      logger.atSevere().withCause(e).log(
          "%s has non-double latitude and/or longitude: (%s, %s)",
          property, latStr.get(), lngStr.get());
      return Optional.empty();
    }
    return timeZoneService.getTimeZone(lat, lng).map(TimeZone::toZoneId);
  }
}
