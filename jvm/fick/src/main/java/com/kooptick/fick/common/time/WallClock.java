package com.kooptick.fick.common.time;

import java.time.Duration;
import java.time.Instant;

public interface WallClock {
  Instant rightNow();

  default Instant ago(Duration duration) {
    return rightNow().minus(duration);
  }
}
