package com.loopathena.scaffold.common.error;

import java.time.Instant;

/**
 * @deprecated the HTTP client should manage rate-limiting itself
 */
public final class RateLimitException extends Exception {
  private final Instant whenToRetry;

  public RateLimitException(Instant whenToRetry) {
    super("time remaining: %s".formatted(whenToRetry));
    this.whenToRetry = whenToRetry;
  }

  public Instant getWhenToRetry() {
    return whenToRetry;
  }
}
