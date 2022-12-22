package com.kooptick.jooptick.fooptick.endpoint;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonSyntaxException;
import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.alert.Alerts;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.service.stripe.StripeWebhookService;
import com.loopathena.scaffold.auth.key.Keychain;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.http.server.Endpoint;
import com.loopathena.scaffold.common.http.server.Verb;
import com.loopathena.scaffold.common.http.server.VerbType;
import com.loopathena.scaffold.payment.StripeEvents;
import com.stripe.Stripe;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.model.StripeObject;
import com.stripe.net.Webhook;
import javax.inject.Inject;
import javax.ws.rs.Consumes;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.core.MediaType;
import spark.Request;
import spark.Response;

@Path("stripe")
public final class StripeWebhookEndpoint implements Endpoint {
  private static final FluentLogger logger = forEnclosingClass();
  private final Keychain keychain;
  private final StripeWebhookService stripeWebhookService;
  private final AdminAlertSender alerts;
  private final Env env;

  @Inject
  StripeWebhookEndpoint(
      Keychain keychain,
      StripeWebhookService stripeWebhookService,
      AdminAlertSender alerts,
      Env env) {
    this.keychain = keychain;
    this.stripeWebhookService = stripeWebhookService;
    this.alerts = alerts;
    this.env = env;
    try {
      keychain.getKey(KeyUsage.STRIPE_WEBHOOK);
    } catch (Keychain.NoSuchKeyException e) {
      Alerts.builder()
          .severity(Alert.Severity.ERROR)
          .affectingSomeone()
          .about("missing %s key".formatted(KeyUsage.STRIPE_WEBHOOK))
          .saying("will not be able to parse incoming Stripe events")
          .send(alerts);
    }
  }

  @Override
  public boolean handles(Verb verb, VerbType verbType) {
    return verb == Verb.POST && verbType == VerbType.INTRANSITIVE;
  }

  @POST
  @Consumes(MediaType.APPLICATION_JSON)
  public SomeSortOfStripeObject onStripeEvent(StripeObject stripeObject) {
    return new SomeSortOfStripeObject();
  }

  @Override
  public Object handle(Request request, Response response) throws Exception {
    String payload = request.body();
    String sigHeader = request.headers("Stripe-Signature");
    Event event;
    try {
      String secret = keychain.getKey(KeyUsage.STRIPE_WEBHOOK).toString();
      event = Webhook.constructEvent(payload, sigHeader, secret);
    } catch (JsonSyntaxException e) {
      logger.atWarning().withCause(e).log("received garbage (non-JSON): %s", payload);
      // Invalid payload
      response.status(400);
      return "";
    } catch (SignatureVerificationException e) {
      logger.atWarning().withCause(e).log("signature was invalid: %s", payload);
      // Invalid signature
      response.status(400);
      return "";
    } catch (RuntimeException e) {
      logger.atWarning().withCause(e).log("non-parseable event received: %s", payload);
      // Invalid payload
      response.status(400);
      return "";
    }
    // Deserialize the nested object inside the event
    StripeEvents.ParsedEvent parsed;
    try {
      parsed = StripeEvents.parse(event);
    } catch (RuntimeException e) {
      // Deserialization failed, probably due to an API version mismatch.
      // Refer to the Javadoc documentation on `EventDataObjectDeserializer` for
      // instructions on how to handle this case, or return an error here.
      Alerts.builder()
          .severity(Alert.Severity.ERROR)
          .affectingSomeone()
          .about("unable to parse Stripe webhook event")
          .saying("JSON:\n%s".formatted(payload))
          .send(alerts);
      response.status(500);
      return "";
    }
    // dev is unstable, they do weird stuff, including sending events with *old* API versions
    if (parsed.serializationError() && env != Env.DEV) {
      Alerts.builder()
          .severity(Alert.Severity.WARNING)
          .affectingSomeone()
          .about("Jooptick may have out-of-date Stripe dependency (but was able to parse event)")
          .saying(
              ("Encountered a deserialization problem usually associated with an API version"
                      + " mismatch. Received Stripe event with API version %s, we are on %s:\n%s")
                  .formatted(event.getApiVersion(), Stripe.API_VERSION, parsed.payload().toJson()))
          .send(alerts);
    }
    // Handle the event. See https://stripe.com/docs/webhooks/signatures and
    // https://stripe.com/docs/billing/subscriptions/build-subscriptions?ui=elements#change-price
    try {
      stripeWebhookService.onStripeEvent(parsed);
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("failed to handle Stripe event properly: %s", event);
      response.status(500);
      return "";
    }
    response.status(200);
    return "";
  }

  record SomeSortOfStripeObject() {}
}
