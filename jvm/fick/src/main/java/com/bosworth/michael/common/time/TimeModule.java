package com.bosworth.michael.common.time;

import com.bosworth.michael.common.Env;
import com.bosworth.michael.common.time.testing.FakeClock;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import java.time.Clock;
import javax.inject.Singleton;

public class TimeModule extends AbstractModule {
  @Provides
  @Singleton
  Clock clock(FakeClock fake, Env env) {
    if (env == Env.TEST) {
      return fake;
    }
    return Clock.systemDefaultZone();
  }

  @Provides
  @Singleton
  WallClock wallClock(Clock clock) {
    return clock::instant;
  }
}
