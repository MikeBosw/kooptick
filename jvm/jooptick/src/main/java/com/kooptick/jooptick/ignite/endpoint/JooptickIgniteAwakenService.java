package com.kooptick.jooptick.ignite.endpoint;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.google.common.util.concurrent.RateLimiter;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.ignite.KooptianCreated;
import com.kooptick.jooptick.entity.ignite.KtgEvent;
import com.kooptick.jooptick.ignite.stripe.JooptickIgniteStripe;
import com.kooptick.jooptick.ktdb.Ktdb;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class JooptickIgniteAwakenService {
  private static final FluentLogger logger = forEnclosingClass();

  private final JooptickIgniteStripe stripe;
  private final Ktdb ktdb;
  private final RateLimiter rateLimit;

  @Inject
  JooptickIgniteAwakenService(JooptickIgniteStripe stripe, Ktdb ktdb) {
    this.stripe = stripe;
    this.ktdb = ktdb;
    rateLimit = RateLimiter.create(10);
  }

  public void onKtgEvent(KtgEvent event) {
    switch (event) {
      case KooptianCreated kc -> onNewKooptian(kc.username());
    }
  }

  private void onNewKooptian(String username) {
    rateLimit.acquire();
    Optional<Kooptian> kooptian = ktdb.findKooptian(username);
    if (kooptian.isEmpty()) {
      logger.atSevere().log("received Kooptian-created event for username not in db: %s", username);
      return;
    }
    stripe.onKooptianCreated(kooptian.get());
  }
}
