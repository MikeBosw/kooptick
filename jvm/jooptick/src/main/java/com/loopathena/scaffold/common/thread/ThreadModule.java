package com.loopathena.scaffold.common.thread;

import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.google.inject.assistedinject.FactoryModuleBuilder;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.thread.testing.FakeSleeper;

public final class ThreadModule extends AbstractModule {

  @Override
  protected void configure() {
    install(
        new FactoryModuleBuilder()
            .implement(RateLimit.class, RateLimit.class)
            .build(RateLimit.Factory.class));
    install(
        new FactoryModuleBuilder()
            .implement(Backoff.class, Backoff.class)
            .build(Backoff.Factory.class));
  }

  @Provides
  RateLimits provideRateLimits(RateLimit.Factory factory) {
    return factory::create;
  }

  @Provides
  Backoff.Backoffs provideBackoffs(Backoff.Factory factory) {
    return factory::create;
  }

  @Provides
  Sleeper provideSleeper(Env env, FakeSleeper fake) {
    if (env == Env.TEST) {
      return fake;
    }
    return duration -> Thread.sleep(duration.toMillis());
  }
}
