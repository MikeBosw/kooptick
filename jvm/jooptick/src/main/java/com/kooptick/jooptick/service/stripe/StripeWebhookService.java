package com.kooptick.jooptick.service.stripe;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonElement;
import com.google.gson.JsonParser;
import com.google.gson.JsonPrimitive;
import com.kooptick.jooptick.entity.stripe.StripeEventExternal;
import com.kooptick.jooptick.ignite.endpoint.JooptickIgniteService;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.id.UuidSource;
import com.loopathena.scaffold.common.json.ImmutableJsonElement;
import com.loopathena.scaffold.common.json.Json;
import com.stripe.model.Event;
import com.stripe.model.StripeObject;
import java.time.Instant;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * A handler for storing Stripe-sent webhook events in the db.
 *
 * <p>See {@link JooptickIgniteService} for the logic that interprets these events and turns them
 * into something of actual use.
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

  @Inject
  StripeWebhookService(UuidSource uuids, Ktdb ktdb) {
    this.uuids = uuids;
    this.ktdb = ktdb;
  }

  /**
   * Handles a parsed Stripe event and stores it in the database.
   *
   * @param event The Stripe event.
   * @param object The parsed payload of the Stripe event.
   */
  public void onStripeEvent(Event event, StripeObject object) {
    logger.atInfo().log("received Stripe event JSON is: \n%s", event.toJson());
    logger.atInfo().log("received Stripe object JSON is: \n%s", object.toJson());
    ImmutableJsonElement json = Json.parseImmutable(event.toJson());
    StripeEventExternal eventNormalized =
        new StripeEventExternal(
            uuids.uuid(),
            event.getType(),
            event.getId(),
            Optional.of(Instant.ofEpochMilli(event.getCreated())),
            getStripeCustomerId(object),
            json.isObject()
                ? json.getAsImmutableJsonObject()
                : Json.parseImmutable("""
{"payload": %s}
""".formatted(event.toJson()))
                    .getAsImmutableJsonObject());
    ktdb.storeStripeEvent(eventNormalized);
  }

  private Optional<String> getStripeCustomerId(StripeObject object) {
    return Optional.of(JsonParser.parseString(object.toJson()))
        .filter(JsonElement::isJsonObject)
        .map(JsonElement::getAsJsonObject)
        .filter(evt -> evt.has("customer"))
        .map(evt -> evt.get("customer"))
        .filter(JsonElement::isJsonObject)
        .map(JsonElement::getAsJsonObject)
        .filter(customer -> customer.has("id"))
        .map(customer -> customer.get("id"))
        .filter(JsonElement::isJsonPrimitive)
        .map(JsonElement::getAsJsonPrimitive)
        .filter(JsonPrimitive::isString)
        .map(JsonPrimitive::getAsString);
  }
}
