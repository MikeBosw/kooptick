package com.kooptick.fick.common.time;

import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.kooptick.fick.common.Env;
import com.kooptick.fick.common.time.testing.FakeClock;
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
