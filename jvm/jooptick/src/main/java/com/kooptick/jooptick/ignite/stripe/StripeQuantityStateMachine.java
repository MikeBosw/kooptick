package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.subscription.KooptianSubscription;
import com.kooptick.jooptick.entity.subscription.KooptianSubscriptionTier;
import com.kooptick.jooptick.geo.TimeZones;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.thread.async.StateMachine;
import com.loopathena.scaffold.common.time.Time;
import com.loopathena.scaffold.common.time.WallClock;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import javax.inject.Inject;
import javax.inject.Singleton;

/** Reports to Stripe how many realties a Kooptian has made use of in a given month. */
@Singleton
class StripeQuantityStateMachine implements StateMachine<Kooptian> {
  private static final FluentLogger logger = forEnclosingClass();
  private final ConcurrentMap<Kooptian, Object> tracked = Maps.newConcurrentMap();
  private final ScheduledExecutorService usageWork;
  private final Ktdb ktdb;
  private final StripeHttp http;
  private final WallClock clock;

  @Inject
  StripeQuantityStateMachine(Shutdown shutdown, Ktdb ktdb, StripeHttp http, WallClock clock) {
    usageWork = Threads.newMultiThreadScheduledExecutor("subscription-usage-reporter", shutdown, 2);
    this.ktdb = ktdb;
    this.http = http;
    this.clock = clock;
  }

  @Override
  public void init() {
    var subscriptions = ktdb.getKooptianSubscriptions();
    subscriptions.forEach(
        (kooptian, subscription) -> {
          if (subscription.isEmpty()) {
            return;
          }
          // this is burst-y and will cause problems given a sufficient number of Kooptians, but
          // not fixing it until we have said problems.
          usageWork.scheduleAtFixedRate(() -> reportUsageIfActive(kooptian), 0, 1, TimeUnit.DAYS);
          tracked.put(kooptian, true);
        });
  }

  private void reportUsageIfActive(Kooptian kooptian) {
    try {
      reportUsageIfActiveUnsafe(kooptian);
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("failed to report usage for %s", kooptian);
    }
  }

  private void reportUsageIfActiveUnsafe(Kooptian kooptian) {
    Optional<KooptianSubscription> subscription = ktdb.of(kooptian).getSubscription();
    Optional<KooptianSubscriptionTier> has = subscription.flatMap(KooptianSubscription::tierActive);
    if (has.isEmpty()) {
      return;
    }
    Instant now = clock.rightNow();
    Instant firstOfMonth = Time.firstInstantOfMonth(now, TimeZones.HOME);
    Instant lastOfMonth = Time.lastInstantOfMonth(now, TimeZones.HOME);
    var realties = ktdb.of(kooptian).getRealtiesActiveBetween(firstOfMonth, lastOfMonth);
    http.setUsage(subscription.get(), realties.size());
  }

  @Override
  public void step(Kooptian kooptian, Runnable onNeedsFurtherAttention) {
    Optional<KooptianSubscription> subscription = ktdb.of(kooptian).getSubscription();
    Optional<KooptianSubscriptionTier> has = subscription.flatMap(KooptianSubscription::tierActive);
    if (has.isEmpty()) {
      return;
    }
    boolean isTracked = tracked.putIfAbsent(kooptian, Boolean.TRUE) == null;
    if (!isTracked) {
      usageWork.scheduleAtFixedRate(() -> reportUsageIfActive(kooptian), 0, 1, TimeUnit.DAYS);
    } else {
      usageWork.submit(() -> this.reportUsageIfActive(kooptian));
    }
  }

  public ImmutableSet<Kooptian> pollKooptiansNeedingUsageReport() {
    var subscriptions = ktdb.getKooptianSubscriptions();
    return subscriptions.entrySet().stream()
        .filter((e) -> e.getValue().isPresent())
        .map(Map.Entry::getKey)
        .collect(toImmutableSet());
  }
}
