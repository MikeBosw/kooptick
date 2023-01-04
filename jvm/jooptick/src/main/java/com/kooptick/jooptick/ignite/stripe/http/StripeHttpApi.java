package com.kooptick.jooptick.ignite.stripe.http;

import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;
import static com.loopathena.scaffold.common.assertion.Asserts.checkPresent;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.Ordering;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.alert.Alerts;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeCustomer;
import com.kooptick.jooptick.entity.stripe.StripeSignUp;
import com.kooptick.jooptick.entity.subscription.Kubscription;
import com.kooptick.jooptick.entity.subscription.KubscriptionTier;
import com.kooptick.jooptick.ignite.stripe.StripeAlerts;
import com.kooptick.jooptick.ignite.stripe.StripeEntities;
import com.kooptick.jooptick.ignite.stripe.StripeEntities.PriceSpec;
import com.kooptick.jooptick.ignite.stripe.StripeSubscriptions;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.ktdb.KtdbEntities;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.time.WallClock;
import com.stripe.model.*;
import java.time.Duration;
import java.time.Instant;
import java.util.Comparator;
import java.util.NoSuchElementException;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * The Stripe API.
 *
 * <p>Whereas {@link StripeHttp} does the actual work of talking to Stripe, {@link StripeHttpApi}
 * manages a certain amount of state (namely, it loads and caches the Price ids on startup), handles
 * any degree of API cruft that isn't necessary to expose to the rest of Jooptick, and sends alerts
 * when something seems to be weird in the world of Stripe.
 */
@Singleton
public final class StripeHttpApi {
  private static final FluentLogger logger = forEnclosingClass();
  private final StripeHttp http;
  private final AtomicReference<Optional<String>> priceIdStarter =
      new AtomicReference<>(Optional.empty());
  private final AtomicReference<Optional<String>> priceIdPro =
      new AtomicReference<>(Optional.empty());
  private final AdminAlertSender alerts;
  private final Ktdb ktdb;
  private final WallClock clock;

  @Inject
  StripeHttpApi(
      StripeHttp http,
      com.kooptick.jooptick.alert.AdminAlertSender alerts,
      Ktdb ktdb,
      WallClock clock) {
    this.http = http;
    this.alerts = alerts;
    this.ktdb = ktdb;
    this.clock = clock;
  }

  public StripeSignUp createCheckout(Kooptian kooptian, KubscriptionTier tier, int realties) {
    PriceSpec price = StripeEntities.from(ktdb.getKubscriptionTier(tier));
    return http.createCheckout(kooptian, price, realties, getPriceId(tier));
  }

  private String getPriceId(KubscriptionTier tier) {
    AtomicReference<Optional<String>> priceId =
        switch (tier) {
          case STARTER -> priceIdStarter;
          case PRO -> priceIdPro;
        };
    if (priceId.get().isEmpty()) {
      // 1) Wrt the race condition: I don't care if we double-request this once in a blue moon.
      // 2) Note to future self: if this line throws an NPE, it means we have somehow forgotten to
      //    call createProductsIfAbsent during program startup.
      String realId = http.getPrice(tier).orElseThrow().getId();
      priceId.compareAndSet(Optional.empty(), Optional.of(realId));
    }
    return priceId.get().orElseThrow();
  }

  /**
   * Creates a customer for the given Kooptian if none exists. Otherwise, returns the current one.
   */
  public StripeCustomer createCustomerIfAbsent(Kooptian kooptian) {
    Optional<StripeCustomer> existingPriorToCreation = getCustomer(kooptian);
    if (existingPriorToCreation.isPresent()) {
      // During normal operations this shouldn't happen, but in the dev environment we create
      // mb@kooptick.com and ms@kooptick.com in the dev DB without their Stripe customer ids.
      logger.atInfo().log("customer already exists for %s: %s", kooptian, existingPriorToCreation);
      return existingPriorToCreation.get();
    }
    return http.createCustomer(kooptian);
  }

  private Optional<StripeCustomer> getCustomer(Kooptian kooptian) {
    CustomerSearchResult customers = http.searchCustomer(kooptian);
    if (customers.getData().size() > 1) {
      Alerts.builder()
          .severity(Alert.Severity.ERROR)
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

  /** Returns the current subscription, be it active or not, for this Kooptian. Zero caching. */
  public Optional<Subscription> getKnownSubscription(Kooptian kooptian) {
    checkPresent(kooptian.stripeCustomer(), "no Stripe customer id: %s", kooptian);
    Optional<Customer> customer = http.getCustomer(kooptian.stripeCustomer().orElseThrow());
    if (customer.isEmpty()) {
      return Optional.empty();
    }
    SubscriptionCollection subscriptionsMaybe = customer.get().getSubscriptions();
    if (subscriptionsMaybe == null) {
      return Optional.empty();
    }
    ImmutableList<Subscription> subscriptions =
        subscriptionsMaybe.getData().stream().collect(toImmutableList());
    ImmutableList<Subscription> actives =
        subscriptions.stream().filter(StripeSubscriptions::isLive).collect(toImmutableList());
    if (actives.size() == 0) {
      return subscriptions.stream().min(Comparator.comparing(Subscription::getId));
    }
    if (actives.size() > 1) {
      Alerts.builder()
          .severity(Alert.Severity.ERROR)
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

  public void setSubscriptionUsage(Kubscription kubscription, int realties) {
    SubscriptionItem item = http.getSubscriptionItem(kubscription);
    if (item.getQuantity() == realties) {
      logger.atInfo().log("not doing anything as subscription qty already=%s: %s", realties, item);
      return;
    }
    http.setSubscriptionUsage(kubscription.kooptian(), item, realties);
  }

  /** Not needed because the customer portal appears to be sufficient. WOO. */
  public void updateTier(Kubscription kubscription, KubscriptionTier tier) {
    String priceId = getPriceId(tier);
    SubscriptionItem item = http.getSubscriptionItem(kubscription);
    if (item.getPrice().getId().equals(priceId)) {
      logger.atInfo().log("not doing anything as tier is already %s: %s", tier, kubscription);
      return;
    }
    http.setTier(kubscription.kooptian(), item, tier, priceId);
  }

  public Optional<KubscriptionTier> getTierFromPrice(String priceId) {
    String starterId = getPriceId(KubscriptionTier.STARTER);
    String proId = getPriceId(KubscriptionTier.PRO);
    if (priceId.equals(starterId)) {
      return Optional.of(KubscriptionTier.STARTER);
    }
    if (priceId.equals(proId)) {
      return Optional.of(KubscriptionTier.PRO);
    }
    return Optional.empty();
  }

  /** Creates Kooptick's product and price entities in Stripe, if necessary. */
  public void setUpStuffInStripe() {
    Stream.of(KubscriptionTier.values())
        .forEach(
            tier -> {
              KtdbEntities.KubscriptionTierDef priceInDb = ktdb.getKubscriptionTier(tier);
              PriceSpec price = StripeEntities.from(priceInDb);
              Entities.ProductCreatedOrFetched productAction = http.createOrGetProduct(tier, price);
              logger.atInfo().log(
                  "%s Stripe product for %s Plan: %s",
                  productAction.action().name().toLowerCase(),
                  tier,
                  productAction.product().getId());
              // we need to load Stripe's price id for each tier we offer
              // but if we query the price id too soon after creating it, Stripe returns null
              Price priceInStripe;
              Instant whenBeganPolling = clock.rightNow();
              while (true) {
                if (productAction.action() == Entities.CreatedOrFetched.CREATED) {
                  if (Threads.sleepInterruptibly(Duration.ofSeconds(2)).wasInterrupted()) {
                    throw new RuntimeException("shutdown in progress");
                  }
                }
                try {
                  priceInStripe = getPrice(tier);
                  if (productAction.action() == Entities.CreatedOrFetched.CREATED) {
                    logger.atInfo().log(
                        "took %s to get price id for %s",
                        Duration.between(whenBeganPolling, clock.rightNow()).toSeconds(), tier);
                  }
                  break;
                } catch (NoSuchElementException e) {
                  if (productAction.action() == Entities.CreatedOrFetched.CREATED) {
                    if (Duration.between(whenBeganPolling, clock.rightNow()).toSeconds() < 15) {
                      continue;
                    }
                  }
                  throw new RuntimeException(
                      "could not find Price entity in Stripe for tier %s".formatted(tier), e);
                }
              }
              logger.atInfo().log("have Stripe price for %s Plan: %s", tier, priceInStripe.getId());
              if (!StripeEntities.from(priceInStripe).equals(price)) {
                Alerts.builder()
                    .severity(Alert.Severity.ERROR)
                    .affectingSomeone()
                    .about(StripeAlerts.OUT_OF_SYNC_SUBSCRIPTION_DEFINITION)
                    .saying(
                        ("""
Price of %s Plan in Stripe doesn't match what we've defined in the DB.

Stripe:
%s

Ktdb:
%s
""")
                            .formatted(tier, priceInStripe, priceInDb))
                    .send(alerts);
              }
            });
  }

  private Price getPrice(KubscriptionTier tier) {
    Price price = http.getPrice(tier).orElseThrow();
    AtomicReference<Optional<String>> priceId =
        switch (tier) {
          case STARTER -> priceIdStarter;
          case PRO -> priceIdPro;
        };
    priceId.compareAndSet(Optional.empty(), Optional.of(price.getId()));
    return price;
  }
}
