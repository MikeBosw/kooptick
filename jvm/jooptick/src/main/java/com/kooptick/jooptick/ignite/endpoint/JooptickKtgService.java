package com.kooptick.jooptick.ignite.endpoint;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.alert.Alerts;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeEventFromDb;
import com.kooptick.jooptick.ignite.stripe.JooptickIgniteStripe;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.thread.RateLimit;
import com.loopathena.scaffold.common.thread.RateLimits;
import java.time.Duration;
import java.util.Optional;
import java.util.UUID;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * Handler for notifications sent by KTG in reaction to particular database changes.
 *
 * <p>Notably, reacts to the insertion of new Stripe events, which is performed by the
 * permission-restricted Fooptick process. (For more details on that process, see {@link
 * com.kooptick.jooptick.fooptick.endpoint.FooptickHookedEndpointModule}.)
 */
@Singleton
public final class JooptickKtgService {
  private static final FluentLogger logger = forEnclosingClass();

  private final JooptickIgniteStripe stripe;
  private final Ktdb ktdb;
  private final AdminAlertSender alerter;
  private final RateLimit rateLimitOnNewKooptian;
  private final RateLimit rateLimitOnNewStripeEvent;
  private final RateLimit rateLimitOnSubscriptionChange;

  @Inject
  JooptickKtgService(
      RateLimits limits, JooptickIgniteStripe stripe, Ktdb ktdb, AdminAlertSender alerter) {
    this.stripe = stripe;
    this.ktdb = ktdb;
    // I have chosen 50 requests per second on a whim, let's see how it holds up
    rateLimitOnNewKooptian = limits.create(Duration.ofSeconds(1), 10);
    rateLimitOnSubscriptionChange = limits.create(Duration.ofSeconds(1), 10);
    rateLimitOnNewStripeEvent = limits.create(Duration.ofSeconds(1), 30);
    this.alerter = alerter;
  }

  public void onKtgEvent(KtgEvent event) {
    switch (event) {
      case KtgKooptianInserted kc -> onNewKooptian(kc.username());
      case KtgStripeEventInserted se -> onNewStripeEvent(se.event());
      case KtgSubscriptionUpserted su -> onSubscriptionChange(su.kooptianId());
    }
  }

  private void onSubscriptionChange(UUID kooptianId) {
    if (rateLimitOnSubscriptionChange.acquireReturningFlag().wasInterrupted()) {
      return;
    }
    Kooptian kooptian = ktdb.getKooptian(kooptianId);
    stripe.onSubscriptionUpserted(kooptian);
  }

  private void onNewStripeEvent(StripeEventFromDb got) {
    if (rateLimitOnNewStripeEvent.acquireReturningFlag().wasInterrupted()) {
      return;
    }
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
    if (rateLimitOnNewKooptian.acquireReturningFlag().wasInterrupted()) {
      return;
    }
    Optional<Kooptian> kooptian = ktdb.findKooptian(username);
    if (kooptian.isEmpty()) {
      logger.atSevere().log("received KtgKooptianInserted for username not in db: %s", username);
      return;
    }
    stripe.onKooptianCreated(kooptian.get());
    Alerts.builder()
        .severity(Alert.Severity.BENIGN)
        .affecting(kooptian.get())
        .about("New sign-up.")
        .saying("")
        .send(alerter);
  }
}
