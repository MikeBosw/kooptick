package com.kooptick.jooptick.ignite.stripe.http;

import com.google.common.collect.Maps;
import com.loopathena.scaffold.common.time.WallClock;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.atomic.AtomicLong;

class StripeIdempotencySource {
  /** Used to generate idempotency keys ingested by Stripe. */
  private final ConcurrentMap<String, AtomicLong> failuresByRequestKey = Maps.newConcurrentMap();

  private final WallClock clock;

  StripeIdempotencySource(WallClock clock) {
    this.clock = clock;
  }

  /**
   * It is safe to retry mutation requests that share the same key.
   *
   * <p>Per <a href="https://stripe.com/docs/api/idempotent_requests?lang=curl">the Stripe docs</a>:
   *
   * <p>Stripe's idempotency works by saving the resulting status code and body of the first request
   * made for any given idempotency key, regardless of whether it succeeded or failed. Subsequent
   * requests with the same key return the same result, including 500 errors.
   *
   * <p>Results are only saved if an API endpoint started executing. If incoming parameters failed
   * validation, or the request conflicted with another that was executing concurrently, no
   * idempotent result is saved because no API endpoint began execution.
   */
  public String getCurrentKey(String semanticRequestKey) {
    return "%s-%s"
        .formatted(
            semanticRequestKey,
            failuresByRequestKey.computeIfAbsent(semanticRequestKey, (ignored) -> nextKey()).get());
  }
  /**
   * When a given request key has failed too many times, we should give up for a while and try again
   * later, but with a new idempotency key. That way we don't just get a cached version of the
   * original error response.
   */
  public void rotateKey(String semanticRequestKey) {
    failuresByRequestKey
        .computeIfAbsent(semanticRequestKey, (ignored) -> nextKey())
        .incrementAndGet();
  }

  private AtomicLong nextKey() {
    return new AtomicLong(clock.rightNow().toEpochMilli());
  }
}
