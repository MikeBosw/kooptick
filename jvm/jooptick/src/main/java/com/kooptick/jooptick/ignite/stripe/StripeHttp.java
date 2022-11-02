package com.kooptick.jooptick.ignite.stripe;

import static com.google.api.client.util.Preconditions.checkArgument;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;
import static com.kooptick.jooptick.ignite.stripe.StripeFlagz.checkStripeVarsDefined;
import static com.loopathena.scaffold.common.assertion.Asserts.checkPresent;

import com.google.common.annotations.VisibleForTesting;
import com.google.common.collect.ImmutableList;
import com.google.common.collect.Ordering;
import com.google.common.flogger.FluentLogger;
import com.google.common.util.concurrent.RateLimiter;
import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.alert.Alerts;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.auth.key.Keychain;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeCheckoutSession;
import com.kooptick.jooptick.entity.stripe.StripeCheckoutSessionBuilder;
import com.kooptick.jooptick.entity.stripe.StripeCustomer;
import com.kooptick.jooptick.entity.subscription.KooptianSubscription;
import com.kooptick.jooptick.entity.subscription.KooptianSubscriptionTier;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.flags.Var;
import com.loopathena.scaffold.common.time.WallClock;
import com.stripe.exception.StripeException;
import com.stripe.model.*;
import com.stripe.model.checkout.Session;
import com.stripe.net.RequestOptions;
import com.stripe.param.CustomerCreateParams;
import com.stripe.param.CustomerSearchParams;
import com.stripe.param.SubscriptionItemUpdateParams;
import com.stripe.param.checkout.SessionCreateParams;
import java.io.IOException;
import java.net.http.HttpClient;
import java.time.Duration;
import java.time.Instant;
import java.util.Comparator;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;
import java.util.stream.Collectors;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
class StripeHttp {
  private static final FluentLogger logger = forEnclosingClass();
  private static final Var<String> KT_DOMAIN =
      Flags.env("KT_DOMAIN").value("https://www.kooptick.com");
  private static final int DEFAULT_NUM_RETRIES = 2;

  private final WallClock clock;
  private final Keychain keychain;
  private final AdminAlertSender alerts;
  /** Solely for testing purposes. Lets us mock out the part where we talk to the internet. */
  private final StripeHttpCmdRunner runner;

  private final StripeIdempotencySource idempotencyForCustomerCreation;
  private final StripeIdempotencySource idempotencyForUsageReporting;
  private final StripeIdempotencySource idempotencyForCheckoutSessionCreation;

  private final RateLimiter rateLimitNormal;
  private final RateLimiter rateLimitSearch;
  private final AtomicReference<Duration> backoff = new AtomicReference<>(Duration.ZERO);

  @Inject
  StripeHttp(
      Env env,
      WallClock clock,
      HttpClient client,
      Keychain keychain,
      AdminAlertSender alerts,
      StripeHttpCmdRunner runner) {
    this.keychain = keychain;
    this.alerts = alerts;
    this.clock = clock;
    this.runner = runner;
    this.rateLimitNormal = RateLimiter.create(env == Env.PROD ? 50 : 12);
    this.rateLimitSearch = RateLimiter.create(10);
    // per Stripe, the rate limit is 100 per second for prod and 25 for dev, except for search API
    // endpoints, which are 20 per second in both environments.
    if (StripeFlagz.STRIPE_PRICE_ID_STARTER.get().isBlank()
        || StripeFlagz.STRIPE_PRICE_ID_PRO.get().isBlank()) {
      Alerts.builder()
          .affectingSomeone()
          .about("StripeHttp constructor detected missing env var for Stripe price id")
          .saying(
              "blank STRIPE_PRICE_ID_STARTER or STRIPE_PRICE_ID_PRO env var, "
                  + "will not be able to create checkout sessions")
          .send(alerts);
    }
    idempotencyForCustomerCreation = new StripeIdempotencySource(clock);
    idempotencyForUsageReporting = new StripeIdempotencySource(clock);
    idempotencyForCheckoutSessionCreation = new StripeIdempotencySource(clock);
  }

  private static Duration increaseBackoff(Duration duration) {
    return duration.toMillis() <= 0 ? Duration.ofSeconds(1) : duration.multipliedBy(2);
  }

  private static Duration decreaseBackoff(Duration duration) {
    return duration.toMillis() >= 2000 ? duration.dividedBy(2) : Duration.ZERO;
  }

  /**
   * Creates a customer for the given Kooptian if none exists. Otherwise, returns the current one.
   */
  StripeCustomer createCustomerIfAbsent(Kooptian kooptian) {
    Optional<StripeCustomer> existingPriorToCreation = getCustomer(kooptian);
    if (existingPriorToCreation.isPresent()) {
      // During normal operations this shouldn't happen, but in the dev environment, it will. The
      // reason being, we create mb@kooptick.com and ms@kooptick.com in the dev DB without their
      // Stripe customer ids.
      logger.atInfo().log("customer already exists for %s: %s", kooptian, existingPriorToCreation);
      return existingPriorToCreation.get();
    }
    Customer customer =
        runMutation(
            new SdkHttpCmd<>(
                CustomerCreateParams.builder()
                    .setEmail(kooptian.username())
                    .putMetadata("kooptian_id", kooptian.id().toString())
                    .build(),
                Customer::create,
                "create customer for %s".formatted(kooptian)),
            idempotencyForCustomerCreation);
    logger.atInfo().log("created customer %s for %s: %s", customer.getId(), kooptian, customer);
    return new StripeCustomer(customer.getId());
  }

  Optional<StripeCustomer> getCustomer(Kooptian kooptian) {
    CustomerSearchResult customers =
        runQuery(
            new SdkHttpCmd<>(
                CustomerSearchParams.builder()
                    .setQuery("metadata[\"kooptian_id\"]:\"%s\"".formatted(kooptian.id()))
                    .build(),
                Customer::search,
                "get customer for %s".formatted(kooptian)));
    if (customers.getData().size() > 1) {
      Alerts.builder()
          .affecting(kooptian)
          .about(StripeAlerts.DUPLICATE_STRIPE_CUSTOMERS)
          .saying("multiple customers created in Stripe for same Kooptian")
          .withDebugInfo(customers.toString())
          .send(alerts);
    }
    Optional<Customer> found =
        customers.getData().stream()
            .min((a, b) -> Ordering.natural().compare(a.getId(), b.getId()));
    found.ifPresent(customer -> logger.atInfo().log("customer for %s is: %s", kooptian, found));
    return found.map(customer -> new StripeCustomer(customer.getId()));
  }

  public void setTier(KooptianSubscription subscription, KooptianSubscriptionTier tier) {
    SubscriptionItem item = getSubscriptionItem(subscription);
    Instant cycleStart = getSubscriptionCycleStart(subscription, item);
    long usageTimestamp = cycleStart.plus(Duration.ofSeconds(1)).getEpochSecond();
    logger.atInfo().log("setting Stripe subscription tier to %s: %s", tier, subscription);
    runMutation(
        new SdkHttpCmd<>(
            SubscriptionItemUpdateParams.builder()
                .setPrice(StripeFlagz.getPriceId(tier))
                .setQuantity(item.getQuantity())
                .build(),
            item::update,
            "set tier of %s to %s at %s".formatted(item.getId(), tier, usageTimestamp)),
        idempotencyForUsageReporting);
  }

  public void setUsage(KooptianSubscription subscription, long realties) {
    SubscriptionItem item = getSubscriptionItem(subscription);
    Instant cycleStart = getSubscriptionCycleStart(subscription, item);
    long usageTimestamp = cycleStart.plus(Duration.ofSeconds(1)).getEpochSecond();
    logger.atInfo().log("setting Stripe usage to %s: %s", realties, subscription);
    runMutation(
        new SdkHttpCmd<>(
            SubscriptionItemUpdateParams.builder().setQuantity(realties).build(),
            item::update,
            "set usage record of %s to %s at %s".formatted(item.getId(), realties, usageTimestamp)),
        idempotencyForUsageReporting);
  }

  /** Returns the current subscription, be it active or not, for this Kooptian. */
  public Optional<Subscription> getCurrentSubscription(Kooptian kooptian) {
    checkStripeVarsDefined();
    checkPresent(kooptian.stripeCustomer(), "no Stripe customer id: %s", kooptian);
    Optional<Customer> customer = getCustomer(kooptian.stripeCustomer().orElseThrow());
    if (customer.isEmpty()) {
      return Optional.empty();
    }
    ImmutableList<Subscription> subscriptions =
        customer.get().getSubscriptions().getData().stream().collect(toImmutableList());
    ImmutableList<Subscription> actives =
        subscriptions.stream().filter(StripeSubscriptions::isLive).collect(toImmutableList());
    if (actives.size() == 0) {
      return subscriptions.stream().min(Comparator.comparing(Subscription::getId));
    }
    if (actives.size() > 1) {
      Alerts.builder()
          .affecting(kooptian)
          .about(StripeAlerts.DUPLICATE_SUBSCRIPTIONS)
          .saying(
              "Multiple subscriptions active for same human:\n\n%s"
                  .formatted(
                      subscriptions.stream()
                          .filter(StripeSubscriptions::isLive)
                          .map(StripeObject::toString)
                          .collect(Collectors.joining("\n\n"))))
          .send(alerts);
    }
    Subscription active =
        actives.stream().min(Comparator.comparing(Subscription::getId)).orElseThrow();
    return Optional.of(active);
  }

  private Optional<Customer> getCustomer(StripeCustomer fromDb) {
    return Optional.of(
        runQuery(
            new SdkHttpCmd<>(fromDb.id(), Customer::retrieve, "retrieve Stripe customer by id")));
  }

  private SubscriptionItem getSubscriptionItem(KooptianSubscription subscription) {
    checkStripeVarsDefined();
    checkPresent(
        subscription.kooptian().stripeCustomer(), "no Stripe customer id: %s", subscription);
    checkPresent(
        subscription.lastStripeSubscriptionItemId(), "no Stripe subscription id: %s", subscription);
    checkPresent(subscription.tierActive(), "cannot update usage for inactive %s", subscription);
    String subscriptionItemId = subscription.lastStripeSubscriptionItemId().orElseThrow();
    var item =
        runQuery(
            new SdkHttpCmd<>(
                subscriptionItemId,
                SubscriptionItem::retrieve,
                "get subscription item %s".formatted(subscriptionItemId)));
    if (StripeSubscriptions.isDead(item)) {
      throw new IllegalStateException(
          "cannot update usage for inactive subscription item: %s".formatted(item));
    }
    return item;
  }

  private Instant getSubscriptionCycleStart(
      KooptianSubscription subscription, SubscriptionItem item) {
    Subscription fromStripe =
        getSubscriptionNotEndingSoon(
            new SdkHttpCmd<>(
                item.getSubscription(),
                Subscription::retrieve,
                "get subscription %s".formatted(item.getSubscription())));
    if (StripeSubscriptions.isDead(fromStripe)) {
      throw new IllegalStateException(
          "cannot update usage for inactive subscription: %s".formatted(fromStripe));
    }
    return Optional.ofNullable(fromStripe.getCurrentPeriodStart())
        .map(Instant::ofEpochSecond)
        .orElseThrow(
            () ->
                new IllegalStateException(
                    "cannot update usage of Subscription with non-existent cycle start date: %s"
                        .formatted(subscription)));
  }

  private Subscription getSubscriptionNotEndingSoon(HttpCmd<Subscription> retrieve) {
    Subscription attempt1 = runQuery(retrieve);
    if (!isSubscriptionEndingSoon(attempt1)) {
      return attempt1;
    }
    logger.atInfo().log("waiting 2 minutes, cycle end date is very close: %s", attempt1);
    try {
      Thread.sleep(Duration.ofMinutes(2).toMillis());
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      throw new RuntimeException(e);
    }
    Subscription attempt2 = runQuery(retrieve);
    if (isSubscriptionEndingSoon(attempt2)) {
      throw new IllegalStateException(
          "error retrieving subscription with not-too-close end date: %s".formatted(attempt2));
    }
    return attempt2;
  }

  private Boolean isSubscriptionEndingSoon(Subscription subscription) {
    Instant now = clock.rightNow();
    return Optional.ofNullable(subscription.getCurrentPeriodEnd())
        .map(Instant::ofEpochSecond)
        .map(end -> Math.abs(Duration.between(now, end).toMinutes()) < 1)
        .orElse(false);
  }

  /**
   * Creates a Stripe checkout session for this Kooptian. Must already have a Stripe customer id.
   * What happens if there's an existing Stripe checkout session for the customer? Does this fail?
   *
   * @throws IllegalArgumentException if the Kooptian has no Stripe customer id.
   */
  StripeCheckoutSession createCheckoutSession(
      Kooptian kooptian, KooptianSubscriptionTier tier, int realties) {
    checkStripeVarsDefined();
    checkArgument(kooptian.stripeCustomer().isPresent(), "%s has no customer id", kooptian);
    logger.atInfo().log("requesting Stripe checkout session for %s at %s", kooptian, tier);
    String requestKey = "create Checkout session %s for %s".formatted(tier, kooptian);
    // we may be in the business of creating checkout sessions multiple times a day. always rotate.
    // we will still benefit from retry-safety logic.
    idempotencyForCheckoutSessionCreation.rotateKey(requestKey);
    Session session =
        runMutation(
            new SdkHttpCmd<>(
                SessionCreateParams.builder()
                    .setMode(SessionCreateParams.Mode.SUBSCRIPTION)
                    .setSuccessUrl(KT_DOMAIN.get() + "/dashboard?success=true")
                    .setCancelUrl(KT_DOMAIN.get() + "/dashboard?canceled=true")
                    .setCustomer(kooptian.stripeCustomer().orElseThrow().id())
                    .setAutomaticTax(
                        SessionCreateParams.AutomaticTax.builder().setEnabled(false).build())
                    .addLineItem(
                        SessionCreateParams.LineItem.builder()
                            .setQuantity((long) realties)
                            .setPrice(StripeFlagz.getPriceId(tier))
                            .build())
                    .build(),
                Session::create,
                requestKey),
            idempotencyForCheckoutSessionCreation);
    return StripeCheckoutSessionBuilder.builder()
        .kooptian(kooptian)
        .stripeId(session.getId())
        .whenCreated(clock.rightNow())
        .whenExpired(Instant.ofEpochSecond(session.getExpiresAt()))
        .checkoutUrl(session.getUrl())
        .build();
  }

  private <T> T runQuery(HttpCmd<T> cmd) {
    return getResponse(cmd, rateLimitSearch, DEFAULT_NUM_RETRIES, Optional.empty());
  }

  private <T> T runMutation(HttpCmd<T> cmd, StripeIdempotencySource idempotency) {
    return getResponse(cmd, rateLimitNormal, DEFAULT_NUM_RETRIES, Optional.of(idempotency));
  }

  private <T> T getResponse(
      HttpCmd<T> cmd,
      RateLimiter limiter,
      int retries,
      Optional<StripeIdempotencySource> idempotency) {
    try {
      Thread.sleep(backoff.get().toMillis());
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      throw new RuntimeException(e);
    }
    try {
      return runner.run(cmd, limiter, idempotency, backoff, keychain);
    } catch (StripeException | IOException e) {
      logger.atSevere().withCause(e).log(
          "request failure, %s retries left: %s", retries, cmd.semanticRequestKey());
      if (retries <= 0) {
        // ok, let's treat this as a real failure and not just some network blip.
        // time for a new idempotency key.
        idempotency.ifPresent(s -> s.rotateKey(cmd.semanticRequestKey()));
        throw new RuntimeException(e);
      }
      // If we got a failure, it may or may not mean that the request we sent was processed. If our
      // request was processed, even partially, Stripe will not actually redo the work, instead
      // sending us a cached version of the error response. In that case there may have been a
      // problem with the request we sent, i.e., an error on our part.
      // If there was some other issue, such as a network or Stripe service outage, the retry may
      // work. We don't change the idempotency key until we've run out of retries (the retries <= 0
      // clause above), at which point we treat it as an error on our part. This way we minimize the
      // risk of duplicate mutations, e.g., double-creation of a customer.
      return getResponse(cmd, limiter, retries - 1, idempotency);
    }
  }

  private interface StripeSdkCmd<T, P> {
    T run(P params, RequestOptions auth) throws StripeException, InterruptedException;
  }

  private interface HttpCmd<T> {
    T runWithoutBackoff(
        RateLimiter limit,
        Optional<StripeIdempotencySource> idempotency,
        AtomicReference<Duration> backoff,
        Keychain keychain)
        throws StripeException, IOException;

    String semanticRequestKey();
  }

  @VisibleForTesting
  static final class StripeHttpCmdRunner {
    <T> T run(
        HttpCmd<T> cmd,
        RateLimiter limiter,
        Optional<StripeIdempotencySource> idempotency,
        AtomicReference<Duration> backoff,
        Keychain keychain)
        throws StripeException, IOException {
      return cmd.runWithoutBackoff(limiter, idempotency, backoff, keychain);
    }
  }

  private record SdkHttpCmd<T, P>(P params, StripeSdkCmd<T, P> cmd, String semanticRequestKey)
      implements HttpCmd<T> {
    @Override
    public T runWithoutBackoff(
        RateLimiter limit,
        Optional<StripeIdempotencySource> idempotency,
        AtomicReference<Duration> backoff,
        Keychain keychain)
        throws StripeException {
      T response;
      try {
        limit.acquire();
        String apiKey = keychain.getKey(KeyUsage.STRIPE_API).toString();
        RequestOptions.RequestOptionsBuilder auth = RequestOptions.builder().setApiKey(apiKey);
        idempotency.ifPresent(i -> auth.setIdempotencyKey(i.getCurrentKey(semanticRequestKey)));
        response = cmd.run(params, auth.build());
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        throw new RuntimeException(
            "aborted Stripe query %s because process is terminal".formatted(params));
      } catch (StripeException e) {
        backoff.updateAndGet(StripeHttp::increaseBackoff);
        throw e;
      }
      backoff.updateAndGet(StripeHttp::decreaseBackoff);
      return response;
    }
  }
}
