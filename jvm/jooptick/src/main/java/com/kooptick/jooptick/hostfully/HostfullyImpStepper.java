package com.kooptick.jooptick.hostfully;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.base.Preconditions.checkState;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.kooptick.jooptick.hostfully.HostfullyFlagz.MAX_REALTIES;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.TimeZoneResult;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.*;
import com.kooptick.jooptick.entity.imp.*;
import com.kooptick.jooptick.entity.imp.ImpTasklet.ImpStateTransformer;
import com.kooptick.jooptick.geo.TimeZoneService;
import com.kooptick.jooptick.imp.ImpStepper;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.alert.AlertSender;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.alert.entity.AlertKey;
import com.loopathena.scaffold.common.error.MichaelException;
import com.loopathena.scaffold.common.error.ReadableException;
import com.loopathena.scaffold.common.json.Json;
import com.loopathena.scaffold.common.thread.Threads;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Optional;
import java.util.TimeZone;
import java.util.function.Predicate;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class HostfullyImpStepper implements ImpStepper {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final HostfullyClient hostfully;
  private final HostfullyBlobNormalizer normalizer;
  private final AlertSender adminNotifier;
  private final TimeZoneService timeZoneService;
  private final Env env;

  @Inject
  HostfullyImpStepper(
      HostfullyClient hostfully,
      HostfullyBlobNormalizer normalizer,
      AlertSender adminAlerter,
      TimeZoneService timeZoneService,
      Env env) {
    this.hostfully = hostfully;
    this.normalizer = normalizer;
    this.adminNotifier = adminAlerter;
    this.timeZoneService = timeZoneService;
    this.env = env;
  }

  private static ImmutableList<HostfullyProperty> propertiesWithUpdate(
      ImpTask task, HostfullyProperty propertyUpdated) {
    var propertyById =
        toPropertyById(
            task.impState().blobFromHostfully().orElseThrow().properties().orElseThrow());
    checkArgument(propertyById.containsKey(propertyUpdated.id()));
    var result =
        propertyById.entrySet().stream()
            .map(e -> e.getKey().equals(propertyUpdated.id()) ? propertyUpdated : e.getValue())
            .collect(toImmutableList());
    assert result.stream()
        .map(HostfullyProperty::id)
        .collect(toImmutableSet())
        .equals(
            task.impState().blobFromHostfully().orElseThrow().properties().orElseThrow().stream()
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

  private static ImpState stateWithPropertyUpdated(
      ImpTask task, HostfullyProperty propertyUpdated) {
    HostfullyImpBlob hostfullyBlobUpdated =
        task.impState()
            .blobFromHostfully()
            .orElseThrow()
            .withProperties(propertiesWithUpdate(task, propertyUpdated));
    return task.impState().withBlobFromHostfully(hostfullyBlobUpdated);
  }

  private static ImmutableList<ImpTasklet> getPropertyTasklets(
      ImpTask task,
      Predicate<HostfullyProperty> filter,
      ImpStateTransformerPropertyFunction function,
      String description) {
    return task.impState().blobFromHostfully().orElseThrow().properties().orElseThrow().stream()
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

  private static ImpTasklet createStep(
      ImpStateTransformerFunction step, String type, ImpTask task) {
    return new ImpTasklet(
        "%s for %s".formatted(type, task.request().kooptian()),
        () -> step.prepareTransformation(task));
  }

  @Override
  public Vendor vendor() {
    return Vendor.HOSTFULLY;
  }

  @Override
  public NextSteps getNextSteps(ImpTask task) {
    checkArgument(task.impState().status() != ImpStatus.TERMINATED);
    checkArgument(
        task.availability() != ImpTask.TaskAvailability.AVAILABLE,
        "cannot proceed with an integration that nobody has claimed");
    boolean skipFetch = task.vendorFetchHint() == ImpTask.VendorFetchHint.SKIP_FETCH;
    if (skipFetch
        && task.impState().lastImpTermination().isPresent()
        && task.impState().lastVendorFetch().isPresent()) {
      // skipping a Hostfully fetch may - or may not - mean we should skip the ETL part. that is,
      // the part where we take the Hostfully data and normalize it into Kooptick data.
      Instant lastImp = task.impState().lastImpTermination().get();
      Instant lastFetch = task.impState().lastVendorFetch().get();
      if (lastFetch.isBefore(lastImp)) {
        // we are not going to fetch new vendor data and we already incorporated the previous
        // fetch successfully. skip this import until it's time to fetch from the vendor again.
        logger.atInfo().log(
            "nothing to do for %s because data is up to date", task.request().kooptian());
        return new NextSteps(
            ImmutableList.of(createStep(this::completeWithNoOp, "do nothing at all", task)),
            OnceTaskletsCompleted.CONTINUE_IF_POSSIBLE);
      }
    }
    ImmutableList<ImpTasklet> unfinished =
        task.tasklets().stream().filter(t -> t.result().isEmpty()).collect(toImmutableList());
    if (!unfinished.isEmpty()) {
      return new NextSteps(unfinished, OnceTaskletsCompleted.CONTINUE_IF_POSSIBLE);
    }
    Optional<HostfullyImpBlob> hostfullyBlobMaybe = task.impState().blobFromHostfully();
    if (hostfullyBlobMaybe.flatMap(HostfullyImpBlob::agency).isEmpty()) {
      checkState(!skipFetch, "vendor fetch was disallowed, but vendor blob is missing agency");
      return new NextSteps(
          ImmutableList.of(createStep(this::initHostfullyAgency, "get agency blob", task)),
          OnceTaskletsCompleted.CONTINUE_IF_POSSIBLE);
    }
    HostfullyImpBlob hostfullyBlob = hostfullyBlobMaybe.get();
    if (hostfullyBlob.owners().isEmpty()) {
      checkState(!skipFetch, "vendor fetch was disallowed, but vendor blob is missing owners");
      return new NextSteps(
          ImmutableList.of(createStep(this::initHostfullyOwners, "get owners", task)),
          OnceTaskletsCompleted.CONTINUE_IF_POSSIBLE);
    }
    if (hostfullyBlob.properties().isEmpty()) {
      checkState(!skipFetch, "vendor fetch was disallowed, but vendor blob is missing properties");
      return new NextSteps(
          ImmutableList.of(createStep(this::initHostfullyPropertyUids, "get property ids", task)),
          OnceTaskletsCompleted.CONTINUE_IF_POSSIBLE);
    }
    {
      ImmutableList<ImpTasklet> tasklets =
          getPropertyTasklets(task, p -> p.owner().isEmpty(), this::initOwner, "get owner");
      if (!tasklets.isEmpty()) {
        if (skipFetch) {
          logger.atInfo().log("not initializing any realty owners because vendor fetch disabled");
        } else {
          return new NextSteps(tasklets, OnceTaskletsCompleted.CONTINUE_IF_POSSIBLE);
        }
      } else {
        logger.atInfo().log("not initializing any realty owners because all owners are confirmed");
      }
    }
    {
      ImmutableList<ImpTasklet> tasklets =
          getPropertyTasklets(
              task, p -> p.blob().isEmpty(), this::initHostfullyPropertyBlob, "get property blob");
      if (!tasklets.isEmpty()) {
        checkState(!skipFetch, "vendor fetch disallowed, but vendor blob is missing properties");
        return new NextSteps(tasklets, OnceTaskletsCompleted.CONTINUE_IF_POSSIBLE);
      }
    }
    {
      ImmutableList<ImpTasklet> tasklets =
          getPropertyTasklets(
              task, p -> p.timeZone().isEmpty(), this::initTimeZone, "get time zone");
      if (!tasklets.isEmpty()) {
        return new NextSteps(tasklets, OnceTaskletsCompleted.CONTINUE_IF_POSSIBLE);
      }
    }
    {
      ImmutableList<ImpTasklet> tasklets =
          getPropertyTasklets(task, p -> p.leads().notYetFetched(), this::initLeads, "get leads");
      if (!tasklets.isEmpty()) {
        // this step and the next one can take a while, a good time to quit and resume the imp
        return new NextSteps(tasklets, OnceTaskletsCompleted.SAVE_AND_QUIT);
      }
    }
    {
      ImmutableList<ImpTasklet> tasklets =
          getPropertyTasklets(
              task, p -> p.orders().notYetFetched(), this::initOrders, "get orders");
      if (!tasklets.isEmpty()) {
        // this step and the next one (completion) can take a while too
        return new NextSteps(tasklets, OnceTaskletsCompleted.SAVE_AND_QUIT);
      }
    }
    return new NextSteps(
        ImmutableList.of(createStep(this::complete, "normalize completed import", task)),
        OnceTaskletsCompleted.CONTINUE_IF_POSSIBLE);
  }

  ImpStateTransformer complete(ImpTask init) {
    normalizer.migrate(init.request(), init.impState().blobFromHostfully().orElseThrow());
    return (t) -> t.impState().withStatus(ImpSuccess.SUCCESS, ImpStatus.TERMINATED);
  }

  ImpStateTransformer completeWithNoOp(@SuppressWarnings("unused") ImpTask ignored) {
    return (t) -> t.impState().withStatus(ImpSuccess.SUCCESS, ImpStatus.TERMINATED);
  }

  ImpStateTransformer initOwner(ImpTask init, HostfullyProperty propertyWithoutOwner)
      throws InterruptedException {
    logger.atInfo().log("initializing owner for %s, %s", init.request(), propertyWithoutOwner);
    Optional<HostfullyOwner> owner;
    try {
      owner = hostfully.withCredentials(init).getOwner(propertyWithoutOwner);
    } catch (WrongNumberOfOwnersException e) {
      throw new MichaelException(
          AlertKey.of(
              "could not determine owner of one or more property for %s"
                  .formatted(e.getKooptian())),
          "task:\n%s\nproperty:\n%s\nowners found:\n%s"
              .formatted(init, e.getProperty(), e.getOwners()));
    }
    return t ->
        stateWithPropertyUpdated(
            t, propertyWithoutOwner.withOwner(new HostfullyOwnerOrNobody(owner)));
  }

  ImpStateTransformer initTimeZone(ImpTask task, HostfullyProperty property) {
    var timeZoneId = getTimeZoneId(property);
    if (timeZoneId.isEmpty()) {
      Alert.builder()
          .severity(Alert.Severity.ERROR)
          .affecting(task.request().kooptian())
          .about(
              "could not determine time zone for %s's property"
                  .formatted(task.request().kooptian()))
          .saying(property.toString())
          .withDebugInfo(property.blob())
          .send(adminNotifier);
    }
    return t -> stateWithPropertyUpdated(t, property.withTimeZone(new TimeZoneResult(timeZoneId)));
  }

  ImpStateTransformer initOrders(ImpTask task, HostfullyProperty propertyWithoutOrders)
      throws InterruptedException {
    if (!propertyWithoutOrders.isActive()) {
      logger.atFine().log(
          "pretending inactive property has 0 orders for %s, %s",
          task.request(), propertyWithoutOrders);
      return t -> stateWithPropertyUpdated(t, propertyWithoutOrders.withOrders(ImmutableList.of()));
    }
    logger.atFine().log("initializing orders for %s, %s", task.request(), propertyWithoutOrders);
    ImmutableList<HostfullyOrder> orders;
    try {
      orders = hostfully.withCredentials(task).getOrders(propertyWithoutOrders);
    } catch (RuntimeException e) {
      logger.atSevere().withCause(e).log("skipping orders for %s", propertyWithoutOrders);
      if (Threads.isInterruption(e)) {
        throw e;
      }
      return t -> stateWithPropertyUpdated(t, propertyWithoutOrders.withOrdersError());
    }
    return t -> stateWithPropertyUpdated(t, propertyWithoutOrders.withOrders(orders));
  }

  ImpStateTransformer initLeads(ImpTask task, HostfullyProperty propertyWithoutLeads)
      throws InterruptedException {
    if (!propertyWithoutLeads.isActive()) {
      logger.atFine().log(
          "pretending inactive property has 0 orders for %s, %s",
          task.request(), propertyWithoutLeads);
      return t -> stateWithPropertyUpdated(t, propertyWithoutLeads.withLeads(ImmutableList.of()));
    }
    logger.atFine().log("initializing leads for %s, %s", task.request(), propertyWithoutLeads);
    ImmutableList<HostfullyLead> leads;
    try {
      leads = hostfully.withCredentials(task).getLeads(propertyWithoutLeads);
    } catch (RuntimeException e) {
      logger.atSevere().withCause(e).log("skipping leads for %s", propertyWithoutLeads);
      if (Threads.isInterruption(e)) {
        throw e;
      }
      return t -> stateWithPropertyUpdated(t, propertyWithoutLeads.withLeadsError());
    }
    return t -> stateWithPropertyUpdated(t, propertyWithoutLeads.withLeads(leads));
  }

  private ImpStateTransformer initHostfullyPropertyBlob(
      ImpTask task, HostfullyProperty propertyUnblobbed) throws InterruptedException {
    logger.atFine().log("initializing blob for %s, %s", task.request(), propertyUnblobbed);
    var propertyWithBlob = hostfully.withCredentials(task).getPropertyWithBlob(propertyUnblobbed);
    return t -> stateWithPropertyUpdated(t, propertyWithBlob);
  }

  ImpStateTransformer initHostfullyPropertyUids(ImpTask init) throws InterruptedException {
    checkArgument(
        init.impState().blobFromHostfully().isPresent()
            && init.impState().blobFromHostfully().get().agency().isPresent()
            && init.impState().blobFromHostfully().get().properties().isEmpty());
    logger.atFine().log("initializing property UIDs for %s", init.request());
    ImmutableList<HostfullyProperty> properties =
        hostfully
            .withCredentials(init)
            .getProperties(
                init.impState().blobFromHostfully().flatMap(HostfullyImpBlob::agency).orElseThrow())
            .stream()
            .map(HostfullyProperty::create)
            .collect(toImmutableList());
    if (properties.isEmpty()) {
      String error;
      try {
        String agency =
            init.impState()
                .blobFromHostfully()
                .get()
                .agency()
                .get()
                .blob()
                .get("name")
                .getAsString();
        error = "The agency %s has no properties.".formatted(agency);
      } catch (RuntimeException e) {
        error = "This agency has no properties associated with it.";
      }
      if (init.request().credentialsHostfully().orElseThrow().isUuidIntegration()) {
        Alert.builder()
            .severity(Alert.Severity.WARNING)
            .affecting(init.request().kooptian())
            .about(
                "cannot import as no properties enabled in Hostfully for "
                    + init.request().kooptian())
            .saying("")
            .send(adminNotifier);
      }
      throw new ReadableException(error, init.toString(), ReadableException.AlertStatus.ALERT_SENT);
    }
    return t ->
        t.impState()
            .withBlobFromHostfully(
                t.impState()
                    .blobFromHostfully()
                    .orElseThrow()
                    .withProperties(
                        env != Env.PROD
                            ? properties.stream()
                                .limit(MAX_REALTIES.get())
                                .collect(toImmutableList())
                            : properties));
  }

  ImpStateTransformer initHostfullyAgency(ImpTask init) throws InterruptedException {
    checkArgument(init.impState().blobFromHostfully().map(b -> b.agency().isEmpty()).orElse(true));
    logger.atFine().log("initializing agency for %s", init.request());
    var agency = hostfully.withCredentials(init).getAgency();
    return t ->
        t.impState()
            .withBlobFromHostfully(
                t.impState()
                    .blobFromHostfully()
                    .map(b -> b.withAgency(agency))
                    .orElse(
                        new HostfullyImpBlob(
                            Optional.of(agency), Optional.empty(), Optional.empty())));
  }

  ImpStateTransformer initHostfullyOwners(ImpTask task) throws InterruptedException {
    checkArgument(task.impState().blobFromHostfully().map(b -> b.owners().isEmpty()).orElse(true));
    logger.atInfo().log("initializing owners for %s", task.request());
    var agency = task.impState().blobFromHostfully().orElseThrow().agency().orElseThrow();
    var owners = hostfully.withCredentials(task).getOwners(agency);
    return t ->
        t.impState()
            .withBlobFromHostfully(
                t.impState().blobFromHostfully().orElseThrow().withOwners(owners));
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

  private interface ImpStateTransformerFunction {
    ImpStateTransformer prepareTransformation(ImpTask task) throws InterruptedException;
  }

  private interface ImpStateTransformerPropertyFunction {
    ImpStateTransformer prepareTransformation(ImpTask task, HostfullyProperty property)
        throws InterruptedException;
  }
}
