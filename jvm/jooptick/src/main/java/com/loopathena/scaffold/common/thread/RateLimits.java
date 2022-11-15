package com.loopathena.scaffold.common.thread;

import java.time.Duration;

public interface RateLimits extends RateLimit.Factory {
  RateLimit create(Duration window, int maxCalls);

  default RateLimit.Composer compose(Duration window, int maxCalls) {
    return new RateLimit.Composer(this, window, maxCalls);
  }
}
