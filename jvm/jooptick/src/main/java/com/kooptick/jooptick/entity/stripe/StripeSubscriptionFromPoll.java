package com.kooptick.jooptick.entity.stripe;

import com.kooptick.jooptick.entity.Kooptian;
import com.loopathena.scaffold.common.json.ImmutableJsonElement;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import com.loopathena.scaffold.common.json.Json;
import com.stripe.model.StripeObject;
import com.stripe.model.Subscription;
import java.util.Optional;

/** Immutable wrapper of Stripe's {@link Subscription} object returned by an HTTP poll. */
public record StripeSubscriptionFromPoll(Kooptian kooptian, Optional<ImmutableJsonObject> blob)
    implements StripeStateUpdate {

  public static StripeSubscriptionFromPoll fromStripeObject(
      Kooptian kooptian, Optional<Subscription> subscription) {
    return new StripeSubscriptionFromPoll(
        kooptian,
        subscription
            .map(StripeObject::toJson)
            .map(Json::parseImmutable)
            .map(ImmutableJsonElement::getAsImmutableJsonObject));
  }

  public Optional<Subscription> toStripeObject() {
    return blob.map(o -> Subscription.GSON.fromJson(o.toString(), Subscription.class));
  }
}
