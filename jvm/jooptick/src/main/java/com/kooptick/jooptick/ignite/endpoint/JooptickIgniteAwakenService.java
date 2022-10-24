package com.kooptick.jooptick.ignite.endpoint;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.google.common.util.concurrent.RateLimiter;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.ignite.KtgKooptianInserted;
import com.kooptick.jooptick.entity.ignite.KtgStripeEventInserted;
import com.kooptick.jooptick.entity.ignite.KtgTriggeredEvent;
import com.kooptick.jooptick.entity.stripe.StripeEventFromDb;
import com.kooptick.jooptick.ignite.stripe.JooptickIgniteStripe;
import com.kooptick.jooptick.ktdb.Ktdb;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * Handler for notifications sent by KTG in reaction to particular database changes.
 *
 * <p>Notably, reacts to the insertion of new Stripe events, which is effected by the
 * permission-restricted Fooptick process. (For more details on that process, see {@link
 * com.kooptick.jooptick.fooptick.endpoint.FooptickHookedEndpointModule}.)
 */
@Singleton
public final class JooptickIgniteAwakenService {
  private static final FluentLogger logger = forEnclosingClass();

  private final JooptickIgniteStripe stripe;
  private final Ktdb ktdb;
  private final RateLimiter rateLimit;
  private final RateLimiter rateLimitStripe;

  @Inject
  JooptickIgniteAwakenService(JooptickIgniteStripe stripe, Ktdb ktdb) {
    this.stripe = stripe;
    this.ktdb = ktdb;
    rateLimit = RateLimiter.create(10);
    rateLimitStripe = RateLimiter.create(25);
  }

  public void onKtgEvent(KtgTriggeredEvent event) {
    switch (event) {
      case KtgKooptianInserted kc -> onNewKooptian(kc.username());
      case KtgStripeEventInserted se -> onNewStripeEvent(se.event());
    }
  }

  private void onNewStripeEvent(StripeEventFromDb got) {
    rateLimitStripe.acquire();
    // as a security precaution, load the event directly from the database. the attack vector of
    // concern here would be somebody successfully forging a Stripe message and successfully
    // reaching Jooptick's internal endpoint, which seems improbable, but I think we can afford the
    // extra db call for now.
    Optional<StripeEventFromDb> event = ktdb.getStripeEvent(got.id());
    if (event.isEmpty()) {
      logger.atSevere().log("received KtgStripeEventInserted for event id not in db: %s", got.id());
      return;
    }
    stripe.onWebhookEvent(event.get());
  }

  private void onNewKooptian(String username) {
    rateLimit.acquire();
    Optional<Kooptian> kooptian = ktdb.findKooptian(username);
    if (kooptian.isEmpty()) {
      logger.atSevere().log("received KtgKooptianInserted for username not in db: %s", username);
      return;
    }
    stripe.onKooptianCreated(kooptian.get());
  }
}
