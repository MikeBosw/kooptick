package com.loopathena.scaffold.common.thread;

import com.google.common.flogger.FluentLogger;

public interface Backoffs extends Backoff.Factory {
  /**
   * Backs off at delays that increase by 2x each time there's an error and that decrease by 2x each
   * time there's a success, with a minimum increment of 1 second and a minimum backoff of 0. (If
   * there are no errors, there is no backoff.)
   */
  default Backoff quadratic(FluentLogger logger) {
    return create(BackoffStrategies.quadratic(), logger);
  }

  /**
   * Backs off at delays that increase by 2x each time there's an error and that decrease by 2x each
   * time there's a success, with a minimum increment of 1 second and the specified minimum backoff.
   * (Even if there are no errors, there is a backoff.)
   */
  default Backoff quadratic(RateLimit minimum, FluentLogger logger) {
    return create(BackoffStrategies.quadratic(minimum::acquireOrGetTimeToWait), logger);
  }
}
