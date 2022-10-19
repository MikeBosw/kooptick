package com.kooptick.jooptick.fooptick.endpoint;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonSyntaxException;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.auth.key.Keychain;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.model.EventDataObjectDeserializer;
import com.stripe.model.StripeObject;
import com.stripe.net.Webhook;
import com.worthworth.scaffold.common.http.server.Endpoint;
import com.worthworth.scaffold.common.http.server.Verb;
import com.worthworth.scaffold.common.http.server.VerbType;
import javax.inject.Inject;
import javax.ws.rs.Consumes;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.core.MediaType;
import spark.Request;
import spark.Response;

@Path("stripe")
public class StripeWebhookHttp implements Endpoint {
  private static final FluentLogger logger = forEnclosingClass();
  private final Keychain keychain;

  @Inject
  StripeWebhookHttp(Keychain keychain) {
    this.keychain = keychain;
    assertWebhookKey(keychain);
  }

  private static void assertWebhookKey(Keychain keychain) {
    keychain.getKey(KeyUsage.STRIPE_WEBHOOK);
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
      // Invalid payload
      response.status(400);
      return "";
    } catch (SignatureVerificationException e) {
      // Invalid signature
      response.status(400);
      return "";
    }
    // Deserialize the nested object inside the event
    EventDataObjectDeserializer dataObjectDeserializer = event.getDataObjectDeserializer();
    StripeObject stripeObject;
    if (dataObjectDeserializer.getObject().isPresent()) {
      stripeObject = dataObjectDeserializer.getObject().get();
    } else {
      // Deserialization failed, probably due to an API version mismatch.
      // Refer to the Javadoc documentation on `EventDataObjectDeserializer` for
      // instructions on how to handle this case, or return an error here.
      logger.atSevere().log("unable to parse Stripe webhook event: %s", payload);
      response.status(500);
      return "";
    }
    // Handle the event. See https://stripe.com/docs/webhooks/signatures and
    // https://stripe.com/docs/billing/subscriptions/build-subscriptions?ui=elements#change-price
    switch (event.getType()) {
      case "invoice.paid":
        // Used to provision services after the trial has ended.
        // The status of the invoice will show up as paid. Store the status in your
        // database to reference when a user accesses your service to avoid hitting rate
        // limits.
        break;
      case "invoice.payment_failed":
        // If the payment fails or the customer does not have a valid payment method,
        // an invoice.payment_failed event is sent, the subscription becomes past_due.
        // Use this webhook to notify your user that their payment has
        // failed and to retrieve new card details.
        break;
      case "customer.subscription.deleted":
        // handle subscription canceled automatically based
        // upon your subscription settings. Or if the user
        // cancels it.
        break;
      default:
        // Unhandled event type
    }
    logger.atInfo().log("parsed stripe event is: \n%s", stripeObject.toJson());
    response.status(200);
    return "";
  }

  record SomeSortOfStripeObject() {}
}
