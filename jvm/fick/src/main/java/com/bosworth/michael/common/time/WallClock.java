package com.bosworth.michael.common.time;

import java.time.Instant;

public interface WallClock {
  Instant rightNow();
}
