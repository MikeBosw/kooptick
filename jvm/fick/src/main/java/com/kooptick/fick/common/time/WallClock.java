package com.kooptick.fick.common.time;

import java.time.Instant;

public interface WallClock {
  Instant rightNow();
}
