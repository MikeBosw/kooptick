package com.loopathena.scaffold.common.thread;

import com.google.common.collect.Ordering;
import java.time.Duration;

public interface BackoffStrategy {
  Duration computeDelay(Duration previous, Backoff.MostRecentStatus status);

  /** When an error occurs, the backoff is bumped up to at least the given min. */
  default BackoffStrategy withMinOnError(Duration minOnError) {
    var me = this;
    return (previous, status) ->
        switch (status) {
          case OK -> me.computeDelay(previous, status);
          case ERROR -> Ordering.natural().max(me.computeDelay(previous, status), minOnError);
        };
  }
}
