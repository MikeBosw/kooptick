package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.base.Throwables;
import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Maps;
import com.google.common.eventbus.EventBus;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.alert.Alerts;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.*;
import com.kooptick.jooptick.entity.subscription.KubscriptionTier;
import com.kooptick.jooptick.ignite.stripe.http.StripeHttpApi;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.json.Json;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.RateLimit;
import com.loopathena.scaffold.common.thread.RateLimits;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.time.WallClock;
import com.loopathena.scaffold.payment.StripeEvents;
import com.stripe.model.Event;
import com.stripe.model.StripeObject;
import com.stripe.model.Subscription;
import com.stripe.model.SubscriptionItem;
import com.stripe.model.checkout.Session;
import com.stripe.net.ApiResource;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.*;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * ETL service that interprets Stripe events, be they recently inserted in the db by the Stripe
 * webhook or synthetically generated in reaction to a polling update, and updates the appropriate
 * rows in kooptian_subscription or stripe_checkout_session accordingly.
 */
@Singleton
final class StripeEventEtlLoop {
  private static final FluentLogger logger = forEnclosingClass();
  private final BlockingQueue<StripeStateUpdate> inbound = new LinkedBlockingQueue<>();
  private final ConcurrentMap<UUID, Instant> noticed = Maps.newConcurrentMap();

  private final ExecutorService etlLoop;
  private final ScheduledExecutorService nanny;
  private final WallClock clock;
  private final RateLimit alertLimit;
  private final AdminAlertSender alerts;
  private final Ktdb ktdb;
  private final StripeHttpApi stripe;
  private final Env env;

  @Inject
  StripeEventEtlLoop(
      RateLimits limits,
      EventBus bus,
      Shutdown shutdown,
      WallClock clock,
      AdminAlertSender alerts,
      Ktdb ktdb,
      StripeHttpApi stripe,
      Env env) {
    etlLoop = Threads.newSingleThreadExecutor("stripe-event-etl", shutdown);
    nanny = Threads.newSingleThreadScheduledExecutor("stripe-event-etl-nanny", shutdown);
    alertLimit = limits.create(Duration.ofMinutes(1), 10);
    this.alerts = alerts;
    this.clock = clock;
    this.ktdb = ktdb;
    this.stripe = stripe;
    this.env = env;
    bus.register(this);
  }

  public void start() {
    nanny.scheduleAtFixedRate(
        this::pollForUnnoticedEvents, 0, env == Env.DEV ? 5 : 30, TimeUnit.SECONDS);
    etlLoop.submit(this::runEtlLoop);
  }

  private void pollForUnnoticedEvents() {
    try {
      ktdb.getStripeEventsFrom(clock.rightNow().minus(Duration.ofDays(1))).stream()
          .filter(e -> e.etlStatus() == StripeEtlStatus.NOTHING_DONE)
          .forEach(inbound::add);
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("failed to poll for unnoticed Stripe events");
    }
  }

  private void runEtlLoop() {
    while (!Thread.currentThread().isInterrupted()) {
      StripeStateUpdate update;
      try {
        update = inbound.take();
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        break;
      }
      if (update instanceof StripeSubscriptionFromPoll event) {
        try {
          this.onSubscriptionUpdate(event.toStripeObject(), event.kooptian());
        } catch (Exception e) {
          if (Thread.currentThread().isInterrupted()) {
            break;
          }
          Alerts.builder()
              .severity(Alert.Severity.ERROR)
              .affecting(event.kooptian())
              .about("failed to incorporate Stripe subscription update")
              .saying(
                  "failed to incorporate subscription update: \n\n%s"
                      .formatted(event.toStripeObject()))
              .send(alerts);
        }
        continue;
      }
      StripeEventFromDb event = (StripeEventFromDb) update;
      Instant alreadyNoticed = noticed.putIfAbsent(event.id(), clock.rightNow());
      if (alreadyNoticed != null) {
        // this can happen because we have redundant ways of receiving Stripe events, one via the
        // Hasura webhook and another as an insurance policy via DB polling
        continue;
      }
      nanny.schedule(() -> noticed.remove(event.id()), 2, TimeUnit.DAYS);
      logger.atInfo().log("inbound Stripe event %s: %s", event.stripeEventType(), event);
      Optional<Kooptian> kooptian;
      try {
        kooptian = getKooptian(event);
      } catch (Exception e) {
        if (Thread.currentThread().isInterrupted()) {
          break;
        }
        markFailure(event, e, Optional.empty());
        continue;
      }
      if (kooptian.isEmpty()
          && event
              .stripeEventType()
              .strip()
              .matches(
                  "checkout\\.session\\.completed"
                      + "|customer\\.subscription\\.updated"
                      + "|customer\\.subscription\\.created"
                      + "|customer\\.subscription\\.deleted")) {
        markFailure(
            event,
            "no Kooptian corresponds to Stripe event, yet event is important",
            Optional.empty());
        continue;
      }
      try {
        kooptian.ifPresent(value -> handleEvent(event, value));
        markHandled(event);
      } catch (Exception e) {
        if (Thread.currentThread().isInterrupted()) {
          break;
        }
        markFailure(event, e, kooptian);
      }
    }
    logger.atInfo().log("exiting stripe-event-etl loop due to shutdown");
  }

  private Optional<Kooptian> getKooptian(StripeEventFromDb fromDb) {
    if (fromDb.stripeCustomerId().isEmpty()) {
      return Optional.empty();
    }
    return ktdb.findKooptianByStripeCustomerId(new StripeCustomer(fromDb.stripeCustomerId().get()));
  }

  private void markFailure(StripeEventFromDb event, Exception e, Optional<Kooptian> kooptian) {
    String comment =
        "message: %s, trace: \n%s".formatted(e.getMessage(), Throwables.getStackTraceAsString(e));
    markFailure(event, comment, kooptian);
  }

  private void markFailure(StripeEventFromDb event, String comment, Optional<Kooptian> kooptian) {
    try {
      ktdb.updateStripeEvent(
          StripeEventFromDbBuilder.from(event)
              .with()
              .etlStatus(StripeEtlStatus.ERROR)
              .etlComment(Optional.of(comment))
              .build());
      Alerts.builder()
          .severity(Alert.Severity.ERROR)
          .affectingMaybe(kooptian)
          .about(comment)
          .saying(Json.pretty(event.blob()))
          .send(alerts);
    } catch (Exception e) {
      logger.atSevere().log(
          "failed to report failure, comment=%s, event=%s, kooptian=%s", comment, event, kooptian);
    }
  }

  private void handleEvent(StripeEventFromDb fromDb, Kooptian kooptian) {
    // Here is where we must interpret checkout- and subscription-related events.
    Event event = ApiResource.GSON.fromJson(fromDb.blob().toString(), Event.class);
    StripeObject object = StripeEvents.parse(event).payload();
    switch (object) {
      case Subscription subscription -> onSubscriptionUpdate(Optional.of(subscription), kooptian);
      case Session checkout -> onCheckoutUpsert(checkout, kooptian);
      default -> logger.atInfo().log("no handler for type %s, nothing to do", object.getClass());
    }
  }

  private void markHandled(StripeEventFromDb event) {
    ktdb.updateStripeEvent(StripeEventFromDbBuilder.from(event).withEtlStatus(StripeEtlStatus.OK));
  }

  private void onSubscriptionUpdate(Optional<Subscription> subscriptionMaybe, Kooptian kooptian) {
    if (subscriptionMaybe.isEmpty()) {
      ktdb.of(kooptian).cancelSubscription(false);
      return;
    }
    Subscription subscription = subscriptionMaybe.get();
    if (StripeSubscriptions.isDead(subscription)) {
      ktdb.of(kooptian).cancelSubscription("canceled".equals(subscription.getStatus()));
      return;
    }
    List<SubscriptionItem> items = subscription.getItems().getData();
    ImmutableSet<String> activePrices =
        items.stream()
            .filter(StripeSubscriptions::isLive)
            .map(i -> i.getPrice().getId())
            .collect(toImmutableSet());
    if (activePrices.size() > 1) {
      Alerts.builder()
          .severity(Alert.Severity.ERROR)
          .affecting(kooptian)
          .about("multiple active Stripe subscriptions for %s!".formatted(kooptian))
          .saying("subscriptions: %s".formatted(subscription.getItems()))
          .send(alerts);
    }
    if (activePrices.size() == 0) {
      // For now, I'm not distinguishing between Kooptian-initiated cancellation and expiration
      // ...because I don't know how to check for that at the per-item level. Why is there "active"
      // at both the subscription level and the subscription-item level?
      ktdb.of(kooptian).cancelSubscription(false);
      return;
    }
    // As soon as we know the subscription has been created, expire the checkout session. Checkout
    // sessions cannot be reused, so a new one would need to be created in the case of cancellation.
    ktdb.of(kooptian)
        .getCheckoutSession()
        .ifPresent(
            checkout ->
                ktdb.of(kooptian)
                    .upsertCheckoutSession(
                        StripeSignUpBuilder.from(checkout)
                            .withWhenExpired(clock.rightNow().minus(Duration.ofSeconds(1)))));
    ImmutableList<KubscriptionTier> tiers =
        activePrices.stream()
            .map(stripe::getTierFromPrice)
            .filter(Optional::isPresent)
            .map(Optional::orElseThrow)
            .collect(toImmutableList());
    if (tiers.contains(KubscriptionTier.PRO)) {
      SubscriptionItem item =
          subscription.getItems().getData().stream()
              .filter(
                  i ->
                      stripe.getTierFromPrice(i.getPrice().getId()).orElseThrow()
                          == KubscriptionTier.PRO)
              .findFirst()
              .orElseThrow();
      ktdb.of(kooptian).activateSubscription(KubscriptionTier.PRO, item.getId());
    } else if (tiers.contains(KubscriptionTier.STARTER)) {
      SubscriptionItem item =
          subscription.getItems().getData().stream()
              .filter(
                  i ->
                      stripe.getTierFromPrice(i.getPrice().getId()).orElseThrow()
                          == KubscriptionTier.STARTER)
              .findFirst()
              .orElseThrow();
      ktdb.of(kooptian).activateSubscription(KubscriptionTier.STARTER, item.getId());
    }
    if (tiers.size() != activePrices.size()) {
      Alerts.builder()
          .severity(Alert.Severity.ERROR)
          .affecting(kooptian)
          .about("Kooptian has >= 1 Stripe subscriptions that do not correspond to a known tier")
          .saying("Subscriptions: \n%s".formatted(subscription.getItems()))
          .send(alerts);
    }
  }

  private void onCheckoutUpsert(Session checkout, Kooptian kooptian) {
    if ("complete".equals(checkout.getStatus())) {
      // the subscription update listener suffices to track subscription status.
      // we don't have checkout sessions for anything non-subscription.
      logger.atInfo().log("%s activated subscription %s", kooptian, checkout.getSubscription());
    }
  }

  public void addWork(StripeEventFromDb event) {
    alertIfTooMuchWork();
    if (noticed.containsKey(event.id())) {
      logger.atInfo().log("ignoring duplicate Stripe event: %s", event);
      return;
    }
    inbound.add(event);
  }

  private void alertIfTooMuchWork() {
    if (noticed.size() > 10000) {
      if (alertLimit.tryAcquire()) {
        Alerts.builder()
            .severity(Alert.Severity.ERROR)
            .affectingSomeone()
            .about("troubling number of unique incoming Stripe events")
            .saying("We have %s Stripe events currently in memory: ".formatted(noticed.size()))
            .send(alerts);
      }
    }
  }

  @SuppressWarnings("TypeMayBeWeakened")
  public void onSubscriptionStateChange(StripeSubscriptionFromPoll update) {
    inbound.add(update);
  }
}
