package com.kooptick.jooptick.ignite.stripe.http;

import static com.google.api.client.util.Preconditions.checkArgument;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;
import static com.loopathena.scaffold.common.assertion.Asserts.checkPresent;

import com.google.common.annotations.VisibleForTesting;
import com.google.common.flogger.FluentLogger;
import com.google.inject.Injector;
import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.auth.key.Keychain;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.KooptianBuilder;
import com.kooptick.jooptick.entity.stripe.StripeCustomer;
import com.kooptick.jooptick.entity.stripe.StripeSignUp;
import com.kooptick.jooptick.entity.stripe.StripeSignUpBuilder;
import com.kooptick.jooptick.entity.subscription.Kubscription;
import com.kooptick.jooptick.entity.subscription.KubscriptionBuilder;
import com.kooptick.jooptick.entity.subscription.KubscriptionTier;
import com.kooptick.jooptick.ignite.stripe.StripeConstants;
import com.kooptick.jooptick.ignite.stripe.StripeEntities;
import com.kooptick.jooptick.ignite.stripe.StripeEntities.PriceSpec;
import com.kooptick.jooptick.ignite.stripe.StripeSubscriptions;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.AppEnvFlagz;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.flags.Var;
import com.loopathena.scaffold.common.init.Init;
import com.loopathena.scaffold.common.thread.RateLimit;
import com.loopathena.scaffold.common.time.WallClock;
import com.stripe.exception.InvalidRequestException;
import com.stripe.exception.StripeException;
import com.stripe.model.*;
import com.stripe.model.checkout.Session;
import com.stripe.net.RequestOptions;
import com.stripe.param.*;
import com.stripe.param.checkout.SessionCreateParams;
import java.io.IOException;
import java.net.http.HttpClient;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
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
  /** Solely for testing purposes. Lets us mock out the part where we talk to the internet. */
  private final StripeHttpCmdRunner runner;

  private final StripeIdempotencySource idempotencyForCustomerCreation;
  private final StripeIdempotencySource idempotencyForUsageReporting;
  private final StripeIdempotencySource idempotencyForCheckoutSessionCreation;
  private final RateLimit rateLimitNormal;
  private final RateLimit rateLimitSearch;
  private final AtomicReference<Duration> backoff = new AtomicReference<>(Duration.ZERO);

  @Inject
  StripeHttp(
      RateLimit.Factory limits,
      Env env,
      WallClock clock,
      HttpClient client,
      Keychain keychain,
      AdminAlertSender alerts,
      StripeHttpCmdRunner runner) {
    // per Stripe, the rate limit is 100 per second for prod and 25 for dev, except for search API
    // endpoints, which are 20 per second in both environments.
    idempotencyForCustomerCreation = new StripeIdempotencySource(clock);
    idempotencyForUsageReporting = new StripeIdempotencySource(clock);
    idempotencyForCheckoutSessionCreation = new StripeIdempotencySource(clock);
    this.keychain = keychain;
    this.clock = clock;
    this.runner = runner;
    this.rateLimitNormal = limits.create(Duration.ofSeconds(1), env == Env.PROD ? 50 : 10);
    this.rateLimitSearch = limits.create(Duration.ofSeconds(1), 10);
  }

  private static Duration increaseBackoff(Duration duration) {
    return duration.toMillis() <= 0 ? Duration.ofSeconds(1) : duration.multipliedBy(2);
  }

  private static Duration decreaseBackoff(Duration duration) {
    return duration.toMillis() >= 2000 ? duration.dividedBy(2) : Duration.ZERO;
  }

  StripeCustomer createCustomer(Kooptian kooptian) {
    Customer customer =
        runMutation(
            CustomerCreateParams.builder()
                .setEmail(kooptian.username())
                .putMetadata("kooptian_id", kooptian.id().toString())
                .build(),
            Customer::create,
            "create customer for %s".formatted(kooptian),
            idempotencyForCustomerCreation);
    logger.atInfo().log("created customer %s for %s: %s", customer.getId(), kooptian, customer);
    return new StripeCustomer(customer.getId());
  }

  CustomerSearchResult searchCustomer(Kooptian kooptian) {
    return runQuery(
        CustomerSearchParams.builder()
            .setQuery("metadata[\"kooptian_id\"]:\"%s\"".formatted(kooptian.id()))
            .build(),
        Customer::search,
        "get customer for %s".formatted(kooptian),
        InvalidRequestInterpretation.TREAT_AS_ERROR);
  }

  void setTier(Kooptian kooptian, SubscriptionItem item, KubscriptionTier tier, String priceId) {
    logger.atInfo().log("setting Stripe subscription for %s to %s tier: %s", kooptian, tier, item);
    runMutation(
        SubscriptionItemUpdateParams.builder()
            .setPrice(priceId)
            .setQuantity(item.getQuantity())
            // immediately trigger an invoice for the Kooptian for the X days remaining this period
            .setProrationBehavior(SubscriptionItemUpdateParams.ProrationBehavior.ALWAYS_INVOICE)
            .build(),
        item::update,
        "set tier of %s to %s".formatted(item.getId(), tier),
        idempotencyForUsageReporting);
  }

  public void setSubscriptionUsage(Kooptian kooptian, SubscriptionItem item, long realties) {
    logger.atInfo().log("setting Stripe usage for %s to %s: %s", kooptian, realties, item);
    runMutation(
        SubscriptionItemUpdateParams.builder().setQuantity(realties).build(),
        item::update,
        "set usage record of %s to %s".formatted(item.getId(), realties),
        idempotencyForUsageReporting);
  }

  Optional<Customer> getCustomer(StripeCustomer fromDb) {
    return runQueryOptional(fromDb.id(), Customer::retrieve, "retrieve Stripe customer by id");
  }

  SubscriptionItem getSubscriptionItem(Kubscription subscription) {
    checkPresent(
        subscription.kooptian().stripeCustomer(), "no Stripe customer id: %s", subscription);
    checkPresent(
        subscription.lastStripeSubscriptionItemId(), "no Stripe subscription id: %s", subscription);
    checkPresent(subscription.tierActive(), "cannot update usage for inactive %s", subscription);
    String subscriptionItemId = subscription.lastStripeSubscriptionItemId().orElseThrow();
    var item =
        runQuery(
            subscriptionItemId,
            SubscriptionItem::retrieve,
            "get subscription item %s".formatted(subscriptionItemId),
            InvalidRequestInterpretation.TREAT_AS_ERROR);
    if (StripeSubscriptions.isDead(item)) {
      throw new IllegalStateException(
          "cannot update usage for inactive subscription item: %s".formatted(item));
    }
    return item;
  }

  @SuppressWarnings("unused") // for reference purposes
  private Instant getSubscriptionCycleStart(Kubscription subscription, SubscriptionItem item) {
    Subscription fromStripe = getSubscriptionNotEndingSoon(item.getSubscription());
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

  private Subscription getSubscriptionNotEndingSoon(String subscriptionId) {
    Subscription attempt1 =
        runQuery(
            subscriptionId,
            Subscription::retrieve,
            "get subscription %s".formatted(subscriptionId),
            InvalidRequestInterpretation.TREAT_AS_ERROR);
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
    Subscription attempt2 =
        runQuery(
            subscriptionId,
            Subscription::retrieve,
            "get subscription %s".formatted(subscriptionId),
            InvalidRequestInterpretation.TREAT_AS_ERROR);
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
  StripeSignUp createCheckout(Kooptian kooptian, PriceSpec tier, int realties, String priceId) {
    checkArgument(kooptian.stripeCustomer().isPresent(), "%s has no customer id", kooptian);
    logger.atInfo().log("requesting Stripe checkout session for %s at %s", kooptian, tier);
    String requestKey = "create Checkout session %s for %s".formatted(tier, kooptian);
    // we may be in the business of creating checkout sessions multiple times a day. always rotate.
    // we will still benefit from retry-safety logic.
    idempotencyForCheckoutSessionCreation.rotateKey(requestKey);
    Session session =
        runMutation(
            SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.SUBSCRIPTION)
                .setSuccessUrl(KT_DOMAIN.get() + "/dashboard?success=true")
                .setCancelUrl(KT_DOMAIN.get() + "/dashboard?canceled=true")
                .setCustomer(kooptian.stripeCustomer().orElseThrow().id())
                .setClientReferenceId(kooptian.username())
                .setSubscriptionData(
                    SessionCreateParams.SubscriptionData.builder().setTrialPeriodDays(14L).build())
                .setAutomaticTax(
                    SessionCreateParams.AutomaticTax.builder().setEnabled(false).build())
                .addLineItem(
                    SessionCreateParams.LineItem.builder()
                        .setQuantity(Math.max(realties, 1L))
                        .setPrice(priceId)
                        .setDescription(StripeConstants.description(tier))
                        .build())
                .build(),
            Session::create,
            requestKey,
            idempotencyForCheckoutSessionCreation);
    return StripeSignUpBuilder.builder()
        .kooptian(kooptian)
        .stripeId(session.getId())
        .whenCreated(clock.rightNow())
        .whenExpired(Instant.ofEpochSecond(session.getExpiresAt()))
        .checkoutUrl(session.getUrl())
        .build();
  }

  private <T, P> T runQuery(
      P params,
      StripeSdkCmd<T, P> cmd,
      String semanticRequestKey,
      InvalidRequestInterpretation invalidRequestInterpretation) {
    return getResponse(
        new SdkHttpCmd<>(params, cmd, semanticRequestKey),
        rateLimitSearch,
        DEFAULT_NUM_RETRIES,
        Optional.empty(),
        invalidRequestInterpretation);
  }

  private <T, P> Optional<T> runQueryOptional(
      P params, StripeSdkCmd<T, P> cmd, String semanticRequestKey) {
    try {
      return Optional.ofNullable(
          runQuery(params, cmd, semanticRequestKey, InvalidRequestInterpretation.TREAT_AS_NULL));
    } catch (RuntimeException e) {
      if (e.getCause() instanceof InvalidRequestException) {
        return Optional.empty();
      }
      throw e;
    }
  }

  private <T, P> T runMutation(
      P params,
      StripeSdkCmd<T, P> cmd,
      String semanticRequestKey,
      StripeIdempotencySource idempotency) {
    return getResponse(
        new SdkHttpCmd<>(params, cmd, semanticRequestKey),
        rateLimitNormal,
        DEFAULT_NUM_RETRIES,
        Optional.of(idempotency),
        InvalidRequestInterpretation.TREAT_AS_ERROR);
  }

  private <T> T getResponse(
      HttpCmd<T> cmd,
      RateLimit limit,
      int retries,
      Optional<StripeIdempotencySource> idempotency,
      InvalidRequestInterpretation invalidRequestInterpretation) {
    try {
      Thread.sleep(backoff.get().toMillis());
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      throw new RuntimeException(e);
    }
    try {
      return runner.run(cmd, limit, idempotency, backoff, keychain);
    } catch (StripeException | IOException e) {
      if (e instanceof InvalidRequestException) {
        if (invalidRequestInterpretation == InvalidRequestInterpretation.TREAT_AS_NULL) {
          return null;
        }
      }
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
      return getResponse(cmd, limit, retries - 1, idempotency, invalidRequestInterpretation);
    }
  }

  @SuppressWarnings("unused") // for testing purposes
  private Optional<Price> getPrice(String priceId) {
    return runQueryOptional(priceId, Price::retrieve, "retrieve price by id");
  }

  private Optional<Product> getProduct(KubscriptionTier tier) {
    return runQueryOptional(
        StripeConstants.productId(tier), Product::retrieve, "retrieve product by id");
  }

  public void createPrice(PriceSpec def) {
    runMutation(
        PriceCreateParams.builder()
            .setCurrency("USD")
            .setTaxBehavior(PriceCreateParams.TaxBehavior.INCLUSIVE)
            .setNickname(def.priceName())
            .setTiersMode(PriceCreateParams.TiersMode.GRADUATED)
            .setBillingScheme(PriceCreateParams.BillingScheme.TIERED)
            .setRecurring(
                PriceCreateParams.Recurring.builder()
                    .setInterval(PriceCreateParams.Recurring.Interval.MONTH)
                    .setIntervalCount(1L)
                    .setUsageType(PriceCreateParams.Recurring.UsageType.LICENSED)
                    .build())
            .setProduct(def.productId())
            .addTier(
                PriceCreateParams.Tier.builder()
                    .setUpTo((long) def.realtiesIncluded())
                    .setFlatAmount((long) def.flatRateCents())
                    .build())
            .addTier(
                PriceCreateParams.Tier.builder()
                    .setUpTo(PriceCreateParams.Tier.UpTo.INF)
                    .setUnitAmount((long) def.centsPerAdditional())
                    .build())
            .build(),
        Price::create,
        "create tiered price for %s".formatted(def.productId()),
        new StripeIdempotencySource(clock));
  }

  public Entities.ProductCreatedOrFetched createOrGetProduct(
      KubscriptionTier tier, PriceSpec priceSpec) {
    StripeIdempotencySource idempotency = new StripeIdempotencySource(clock);
    Optional<Product> productMaybe = getProduct(tier);
    Product product =
        productMaybe.orElseGet(
            () ->
                runMutation(
                    ProductCreateParams.builder()
                        .setName("Kooptick %s".formatted(tier))
                        .setDescription(StripeConstants.description(priceSpec))
                        .setId(StripeConstants.productId(tier))
                        .addImage("https://www.kooptick.com/kt-plus-b.png")
                        .build(),
                    Product::create,
                    "create a Kooptick product for both tiers",
                    idempotency));
    Optional<Price> price = getPrice(tier);
    if (price.isEmpty()) {
      createPrice(priceSpec);
    }
    return new Entities.ProductCreatedOrFetched(
        product,
        price.isEmpty() || productMaybe.isEmpty()
            ? Entities.CreatedOrFetched.CREATED
            : Entities.CreatedOrFetched.FETCHED);
  }

  public Optional<Price> getPrice(KubscriptionTier tier) {
    PriceSearchResult prices =
        runQuery(
            PriceSearchParams.builder()
                .setQuery("product:'%s'".formatted(StripeConstants.productId(tier)))
                .addExpand("data.tiers")
                .build(),
            Price::search,
            "find existing price(s) for %s plan".formatted(tier),
            InvalidRequestInterpretation.TREAT_AS_ERROR);
    return prices.getData().stream().filter(p -> p.getNickname().equals(tier.toString())).findAny();
  }

  private enum InvalidRequestInterpretation {
    TREAT_AS_ERROR,
    TREAT_AS_NULL,
  }

  private interface StripeSdkCmd<T, P> {
    T run(P params, RequestOptions auth) throws StripeException, InterruptedException;
  }

  private interface HttpCmd<T> {
    T runWithoutBackoff(
        RateLimit limit,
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
        RateLimit limit,
        Optional<StripeIdempotencySource> idempotency,
        AtomicReference<Duration> backoff,
        Keychain keychain)
        throws StripeException, IOException {
      return cmd.runWithoutBackoff(limit, idempotency, backoff, keychain);
    }
  }

  private record SdkHttpCmd<T, P>(P params, StripeSdkCmd<T, P> cmd, String semanticRequestKey)
      implements HttpCmd<T> {
    @Override
    public T runWithoutBackoff(
        RateLimit limit,
        Optional<StripeIdempotencySource> idempotency,
        AtomicReference<Duration> backoff,
        Keychain keychain)
        throws StripeException {
      T response;
      try {
        limit.acquireThrowing();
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

  static class StripeHttpManualTest {

    public static void main(String[] args) {
      Init.init(args);
      Injector injector = Modules.injector(AppEnvFlagz.env(), App.CLI_TOOL);
      var stripe = injector.getInstance(StripeHttp.class);
      var ktdb = injector.getInstance(Ktdb.class);
      Kooptian testGuy = getKooptian(stripe, "mb@kooptick.com");
      PriceSpec starter = StripeEntities.from(ktdb.getKubscriptionTier(KubscriptionTier.STARTER));
      PriceSpec pro = StripeEntities.from(ktdb.getKubscriptionTier(KubscriptionTier.PRO));
      stripe.createOrGetProduct(KubscriptionTier.STARTER, starter);
      stripe.createOrGetProduct(KubscriptionTier.PRO, pro);
      StripeSignUp checkout =
          stripe.createCheckout(
              testGuy,
              starter,
              20,
              stripe.getPrice(KubscriptionTier.STARTER).orElseThrow().getId());
      System.out.println(checkout.checkoutUrl());
      Subscription subscription =
          stripe.getSubscriptionNotEndingSoon("sub_1Lzi5ALXQWhIve8m0DaQcpIe");
      Kubscription ks =
          KubscriptionBuilder.builder()
              .kooptian(testGuy)
              .tierActive(Optional.of(KubscriptionTier.STARTER))
              .lastStripeSubscriptionItemId(
                  subscription.getItems().getData().stream()
                      .findFirst()
                      .map(SubscriptionItem::getId))
              .build();
      SubscriptionItem item = stripe.getSubscriptionItem(ks);
      stripe.setSubscriptionUsage(ks.kooptian(), item, 26);
    }

    private static Kooptian getKooptian(StripeHttp stripe, String username) {
      Kooptian testGuySansCustomer = new Kooptian(new UUID(0, 0), username, "admin");
      List<Customer> customers = stripe.searchCustomer(testGuySansCustomer).getData();
      StripeCustomer customer;
      if (customers.isEmpty()) {
        customer = stripe.createCustomer(testGuySansCustomer);
      } else {
        customer = new StripeCustomer(customers.get(0).getId());
      }
      return KooptianBuilder.from(testGuySansCustomer).withStripeCustomer(Optional.of(customer));
    }
  }
}
