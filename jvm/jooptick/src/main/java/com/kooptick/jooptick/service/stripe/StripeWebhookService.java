package com.kooptick.jooptick.service.stripe;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.google.gson.JsonPrimitive;
import com.kooptick.jooptick.entity.stripe.StripeEventExternal;
import com.kooptick.jooptick.entity.stripe.StripeEventExternalBuilder;
import com.kooptick.jooptick.ignite.endpoint.JooptickKtgService;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.id.UuidSource;
import com.loopathena.scaffold.common.json.ImmutableJsonElement;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import com.loopathena.scaffold.common.json.Json;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.process.Startup;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.payment.StripeEvents;
import com.stripe.model.Event;
import com.stripe.model.StripeObject;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.LinkedBlockingQueue;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * A handler for storing Stripe-sent webhook events in the db.
 *
 * <p>See {@link JooptickKtgService} for the logic that interprets these events and turns them into
 * something of actual use.
 *
 * <p>Note that this handler runs within a permission-restricted process. (For more details, see
 * {@link com.kooptick.jooptick.fooptick.endpoint.FooptickHookedEndpointModule}.) Its only
 * capability is to write what it receives to the webhook_stripe db table. Once that happens, ktg
 * wakes up JooptickIgnite by sending a notification that a new Stripe event needs to be handled.
 */
@Singleton
public final class StripeWebhookService {
  private static final FluentLogger logger = forEnclosingClass();
  private final UuidSource uuids;
  private final Ktdb ktdb;
  private final ExecutorService dbWorker;
  private final BlockingQueue<StripeEventExternal> events;

  @Inject
  StripeWebhookService(UuidSource uuids, Ktdb ktdb, Startup startup, Shutdown shutdown) {
    this.uuids = uuids;
    this.ktdb = ktdb;
    dbWorker = Threads.newSingleThreadScheduledExecutor("StripeWebhookService db worker", shutdown);
    startup.addCeremony("StripeWebhookService", () -> dbWorker.submit(this::runPersistenceLoop));
    events = new LinkedBlockingQueue<>();
  }

  private void runPersistenceLoop() {
    while (!Thread.currentThread().isInterrupted()) {
      StripeEventExternal event;
      try {
        event = events.take();
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        break;
      }
      ktdb.insertStripeEvent(event);
    }
    logger.atInfo().log("ending StripeWebhookService loop due to shutdown");
  }

  /** Handles a parsed Stripe event and stores it in the database. */
  public void onStripeEvent(StripeEvents.ParsedEvent wrapper) {
    Event event = wrapper.event();
    StripeObject object = wrapper.payload();
    StripeEventExternal eventNormalized;
    try {
      ImmutableJsonElement json = Json.parseImmutable(event.toJson());
      Optional<String> customer = getStripeCustomerId(object);
      ImmutableJsonObject blob =
          json.isObject()
              ? json.getAsImmutableJsonObject()
              : Json.parseImmutable(
                      """
                      {"payload": %s}
                      """
                          .formatted(event.toJson()))
                  .getAsImmutableJsonObject();
      eventNormalized =
          StripeEventExternalBuilder.builder()
              .id(uuids.uuid())
              .stripeEventType(event.getType())
              .stripeEventId(event.getId())
              .stripeWhenCreated(Optional.of(Instant.ofEpochMilli(event.getCreated())))
              .stripeCustomerId(customer)
              .blob(blob)
              .build();
    } catch (RuntimeException e) {
      logger.atSevere().log("unparseable Stripe event JSON is: \n%s", event.toJson());
      logger.atSevere().log("unparseable Stripe object JSON is: \n%s", object.toJson());
      throw e;
    }
    events.add(eventNormalized);
  }

  private Optional<String> getStripeCustomerId(StripeObject object) {
    Optional<JsonObject> root =
        Optional.of(JsonParser.parseString(object.toJson()))
            .filter(JsonElement::isJsonObject)
            .map(JsonElement::getAsJsonObject);
    if (root.filter(evt -> evt.has("object"))
        .map(evt -> evt.get("object"))
        .filter(JsonElement::isJsonPrimitive)
        .map(JsonElement::getAsJsonPrimitive)
        .filter(JsonPrimitive::isString)
        .map(JsonPrimitive::getAsString)
        .filter("customer"::equals)
        .isPresent()) {
      return Optional.ofNullable(root.orElseThrow().get("id").getAsString());
    }
    Optional<JsonElement> customerElement =
        root.filter(evt -> evt.has("customer")).map(evt -> evt.get("customer"));
    if (customerElement.isEmpty()) {
      return Optional.empty();
    }
    Optional<String> asRawId =
        customerElement
            .filter(JsonElement::isJsonPrimitive)
            .map(JsonElement::getAsJsonPrimitive)
            .filter(JsonPrimitive::isString)
            .map(JsonPrimitive::getAsString);
    if (asRawId.isPresent()) {
      return asRawId;
    }
    Optional<String> fromCustomerObject =
        customerElement
            .filter(JsonElement::isJsonObject)
            .map(JsonElement::getAsJsonObject)
            .filter(customer -> customer.has("id"))
            .map(customer -> customer.get("id"))
            .filter(JsonElement::isJsonPrimitive)
            .map(JsonElement::getAsJsonPrimitive)
            .filter(JsonPrimitive::isString)
            .map(JsonPrimitive::getAsString);
    if (fromCustomerObject.isEmpty()) {
      logger.atSevere().log("could not determine customer id of Stripe event: %s", object);
    }
    return fromCustomerObject;
  }
}
