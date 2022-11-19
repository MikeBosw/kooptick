package com.loopathena.scaffold.payment;

import com.stripe.exception.EventDataObjectDeserializationException;
import com.stripe.model.Event;
import com.stripe.model.StripeObject;
import java.util.Optional;

public final class StripeEvents {
  private StripeEvents() {}

  public static ParsedEvent parse(Event event) {
    Optional<StripeObject> happyPath = event.getDataObjectDeserializer().getObject();
    StripeObject object;
    if (happyPath.isPresent()) {
      object = happyPath.get();
    } else {
      try {
        object = event.getDataObjectDeserializer().deserializeUnsafe();
      } catch (EventDataObjectDeserializationException e) {
        throw new RuntimeException(e);
      }
    }
    return new ParsedEvent(event, object, happyPath.isEmpty());
  }

  public record ParsedEvent(Event event, StripeObject payload, boolean serializationError) {}
}
