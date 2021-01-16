package com.kooptick.jooptick.hostfully;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.TimeZoneResult;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyImportBlob;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwner;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwnerOrNobody;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;
import com.kooptick.jooptick.entity.hostfully.HostfullyPropertyId;
import com.kooptick.jooptick.entity.integration.ImportState;
import com.kooptick.jooptick.entity.integration.ImportStatus;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.kooptick.jooptick.entity.integration.ImportTask;
import com.kooptick.jooptick.entity.integration.ImportTasklet;
import com.kooptick.jooptick.entity.integration.ImportTasklet.ImportStateTransformer;
import com.kooptick.jooptick.geo.TimeZoneService;
import com.kooptick.jooptick.integration.IntegrationStepper;
import com.kooptick.jooptick.integration.VendorFetchScheduler;
import com.kooptick.jooptick.notify.admin.AdminNotifier;
import com.kooptick.jooptick.notify.admin.entity.NotificationKey;
import com.worthworth.scaffold.common.error.HumanReadableException;
import com.worthworth.scaffold.common.error.MichaelException;
import com.worthworth.scaffold.common.error.RateLimitException;
import com.worthworth.scaffold.common.json.Json;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Optional;
import java.util.TimeZone;
import java.util.function.Predicate;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class HostfullyIntegrationStepper implements IntegrationStepper {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final HostfullyClient hostfully;
  private final HostfullyBlobNormalizer normalizer;
  private final AdminNotifier adminNotifier;
  private final TimeZoneService timeZoneService;
  private final VendorFetchScheduler vendorScheduler;

  @Inject
  HostfullyIntegrationStepper(
      HostfullyClient hostfully,
      HostfullyBlobNormalizer normalizer,
      AdminNotifier adminNotifier,
      TimeZoneService timeZoneService,
      VendorFetchScheduler vendorScheduler) {
    this.hostfully = hostfully;
    this.normalizer = normalizer;
    this.adminNotifier = adminNotifier;
    this.timeZoneService = timeZoneService;
    this.vendorScheduler = vendorScheduler;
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

  private static ImportState stateWithPropertyUpdated(
      ImportTask task, HostfullyProperty propertyUpdated) {
    HostfullyImportBlob hostfullyBlobUpdated =
        task.importState()
            .blobFromHostfully()
            .orElseThrow()
            .withProperties(propertiesWithUpdate(task, propertyUpdated));
    return task.importState().withBlobFromHostfully(hostfullyBlobUpdated);
  }

  private static ImmutableList<ImportTasklet> getPropertyTasklets(
      ImportTask task,
      Predicate<HostfullyProperty> filter,
      ImportStateTransformerPropertyFunction function,
      String description) {
    return task.importState().blobFromHostfully().orElseThrow().properties().orElseThrow().stream()
        .filter(filter)
        .collect(toImmutableList())
        .stream()
        .map(
            property ->
                createStep(
                    (t) -> function.prepareTransformation(t, property),
                    ("%s of %s").formatted(description, property),
                    task))
        .collect(toImmutableList());
  }

  private static ImportTasklet createStep(
      ImportStateTransformerFunction step, String type, ImportTask task) {
    return new ImportTasklet(
        "%s for %s".formatted(type, task.request().kooptian()),
        () -> step.prepareTransformation(task));
  }

  @Override
  public Vendor vendor() {
    return Vendor.HOSTFULLY;
  }

  @Override
  public ImmutableList<ImportTasklet> getNextSteps(ImportTask task) {
    checkArgument(task.importState().status() != ImportStatus.TERMINATED);
    checkArgument(
        task.availability() != ImportTask.TaskAvailability.AVAILABLE,
        "cannot proceed with an integration that nobody has claimed");
    if (task.vendorFetchHint() == ImportTask.VendorFetchHint.SKIP_FETCH
        && task.importState().lastImportTermination().isPresent()
        && task.importState().lastVendorFetch().isPresent()) {
      // skipping a Hostfully fetch may - or may not - mean we should skip the ETL part. that is,
      // the part where we take the Hostfully data and turn it into Kooptick data.
      Instant lastImport = task.importState().lastImportTermination().get();
      Instant lastFetch = task.importState().lastVendorFetch().get();
      boolean tooSoonToFetchAgain =
          !vendorScheduler.hasPermissionToFetch(
              task.request().credentialsHostfully().orElseThrow());
      if (lastFetch.isBefore(lastImport) && tooSoonToFetchAgain) {
        // we are not going to fetch new vendor data and we already incorporated the previous
        // fetch successfully. skip this import until it's time to fetch from the vendor again.
        logger.atInfo().log(
            "nothing to do for %s because data is up to date", task.request().kooptian());
        return ImmutableList.of(createStep(this::completeWithNoOp, "do nothing at all", task));
      }
    }
    var unfinished =
        task.tasklets().stream().filter(t -> t.result().isEmpty()).collect(toImmutableList());
    if (!unfinished.isEmpty()) {
      return unfinished;
    }
    var hostfullyBlobMaybe = task.importState().blobFromHostfully();
    if (hostfullyBlobMaybe.flatMap(HostfullyImportBlob::agency).isEmpty()) {
      return ImmutableList.of(createStep(this::initHostfullyAgency, "get agency blob", task));
    }
    var hostfullyBlob = hostfullyBlobMaybe.get();
    if (hostfullyBlob.owners().isEmpty()) {
      return ImmutableList.of(createStep(this::initHostfullyOwners, "get owners", task));
    }
    if (hostfullyBlob.properties().isEmpty()) {
      return ImmutableList.of(
          createStep(this::initHostfullyPropertyUids, "get property ids", task));
    }
    {
      var tasklets =
          getPropertyTasklets(task, p -> p.owner().isEmpty(), this::initOwner, "get owner");
      if (!tasklets.isEmpty()) {
        return tasklets;
      }
    }
    {
      var tasklets =
          getPropertyTasklets(
              task, p -> p.blob().isEmpty(), this::initHostfullyPropertyBlob, "get property blob");
      if (!tasklets.isEmpty()) {
        return tasklets;
      }
    }
    {
      var tasklets =
          getPropertyTasklets(
              task, p -> p.timeZone().isEmpty(), this::initTimeZone, "get time zone");
      if (!tasklets.isEmpty()) {
        return tasklets;
      }
    }
    {
      var tasklets =
          getPropertyTasklets(task, p -> p.leads().isEmpty(), this::initLeads, "get leads");
      if (!tasklets.isEmpty()) {
        return tasklets;
      }
    }
    {
      var tasklets =
          getPropertyTasklets(task, p -> p.orders().isEmpty(), this::initOrders, "get orders");
      if (!tasklets.isEmpty()) {
        return tasklets;
      }
    }
    return ImmutableList.of(createStep(this::complete, "normalize completed import", task));
  }

  ImportStateTransformer complete(ImportTask init) {
    normalizer.migrate(
        init.request().kooptian(), init.importState().blobFromHostfully().orElseThrow());
    return (t) -> t.importState().withStatus(ImportSuccess.SUCCESS, ImportStatus.TERMINATED);
  }

  ImportStateTransformer completeWithNoOp(@SuppressWarnings("unused") ImportTask ignored) {
    return (t) -> t.importState().withStatus(ImportSuccess.SUCCESS, ImportStatus.TERMINATED);
  }

  ImportStateTransformer initOwner(ImportTask init, HostfullyProperty propertyWithoutOwner)
      throws RateLimitException {
    logger.atFine().log(
        "initializing Hostfully owner for %s, property %s", init.request(), propertyWithoutOwner);
    Optional<HostfullyOwner> owner;
    try {
      owner = hostfully.withCredentials(init).getOwner(propertyWithoutOwner);
    } catch (WrongNumberOfOwnersException e) {
      throw new MichaelException(
          NotificationKey.of(
              "could not determine owner of one or more property for %s"
                  .formatted(e.getKooptian())),
          "task:\n%s\nproperty:\n%s\nowners found:\n%s"
              .formatted(init, e.getProperty(), e.getOwners()));
    }
    return t ->
        stateWithPropertyUpdated(
            t, propertyWithoutOwner.withOwner(new HostfullyOwnerOrNobody(owner)));
  }

  ImportStateTransformer initTimeZone(ImportTask task, HostfullyProperty property) {
    var timeZoneId = getTimeZoneId(property);
    if (timeZoneId.isEmpty()) {
      adminNotifier.tell(
          NotificationKey.of(
              "could not determine time zone for %s's property"
                  .formatted(task.request().kooptian())),
          "" + property,
          property.blob());
    }
    return t -> stateWithPropertyUpdated(t, property.withTimeZone(new TimeZoneResult(timeZoneId)));
  }

  ImportStateTransformer initOrders(ImportTask task, HostfullyProperty propertyWithoutOrders)
      throws RateLimitException {
    logger.atFine().log(
        "initializing Hostfully property orders for %s, property %s",
        task.request(), propertyWithoutOrders);
    var orders = hostfully.withCredentials(task).getOrders(propertyWithoutOrders);
    return t -> stateWithPropertyUpdated(t, propertyWithoutOrders.withOrders(orders));
  }

  ImportStateTransformer initLeads(ImportTask task, HostfullyProperty propertyWithoutLeads)
      throws RateLimitException {
    logger.atFine().log(
        "initializing Hostfully property leads for %s, property %s",
        task.request(), propertyWithoutLeads);
    var leads = hostfully.withCredentials(task).getLeads(propertyWithoutLeads);
    return t -> stateWithPropertyUpdated(t, propertyWithoutLeads.withLeads(leads));
  }

  private ImportStateTransformer initHostfullyPropertyBlob(
      ImportTask task, HostfullyProperty propertyUnblobbed) throws RateLimitException {
    logger.atFine().log(
        "initializing Hostfully property blob for %s, property %s",
        task.request(), propertyUnblobbed);
    var propertyWithBlob = hostfully.withCredentials(task).getPropertyWithBlob(propertyUnblobbed);
    return t -> stateWithPropertyUpdated(t, propertyWithBlob);
  }

  ImportStateTransformer initHostfullyPropertyUids(ImportTask init) throws RateLimitException {
    checkArgument(
        init.importState().blobFromHostfully().isPresent()
            && init.importState().blobFromHostfully().get().agency().isPresent()
            && init.importState().blobFromHostfully().get().properties().isEmpty());
    logger.atFine().log("initializing Hostfully property UIDs for %s", init.request());
    var properties =
        hostfully
            .withCredentials(init)
            .getProperties(
                init.importState()
                    .blobFromHostfully()
                    .flatMap(HostfullyImportBlob::agency)
                    .orElseThrow());
    if (properties.isEmpty()) {
      throw new HumanReadableException(
          "This Hostfully account does not have any properties.", init.toString());
    }
    return t ->
        t.importState()
            .withBlobFromHostfully(
                t.importState().blobFromHostfully().orElseThrow().withProperties(properties));
  }

  ImportStateTransformer initHostfullyAgency(ImportTask init) throws RateLimitException {
    checkArgument(
        init.importState().blobFromHostfully().map(b -> b.agency().isEmpty()).orElse(true));
    logger.atFine().log("initializing Hostfully agency for %s", init.request());
    var agency = hostfully.withCredentials(init).getAgency();
    return t ->
        t.importState()
            .withBlobFromHostfully(
                t.importState()
                    .blobFromHostfully()
                    .map(b -> b.withAgency(agency))
                    .orElse(
                        new HostfullyImportBlob(
                            Optional.of(agency), Optional.empty(), Optional.empty())));
  }

  ImportStateTransformer initHostfullyOwners(ImportTask task) throws RateLimitException {
    checkArgument(
        task.importState().blobFromHostfully().map(b -> b.owners().isEmpty()).orElse(true));
    logger.atFine().log("initializing Hostfully owners for %s", task.request());
    var agency = task.importState().blobFromHostfully().orElseThrow().agency().orElseThrow();
    var owners = hostfully.withCredentials(task).getOwners(agency);
    return t ->
        t.importState()
            .withBlobFromHostfully(
                t.importState().blobFromHostfully().orElseThrow().withOwners(owners));
  }

  private Optional<ZoneId> getTimeZoneId(HostfullyProperty property) {
    var latStr = Json.from(property.blob().orElseThrow()).getString("latitude");
    var lngStr = Json.from(property.blob().orElseThrow()).getString("longitude");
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

  private interface ImportStateTransformerFunction {
    ImportStateTransformer prepareTransformation(ImportTask task) throws RateLimitException;
  }

  private interface ImportStateTransformerPropertyFunction {
    ImportStateTransformer prepareTransformation(ImportTask task, HostfullyProperty property)
        throws RateLimitException;
  }
}
