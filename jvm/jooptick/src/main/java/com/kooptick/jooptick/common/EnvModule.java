package com.kooptick.jooptick.common;

import com.google.inject.AbstractModule;

public class EnvModule extends AbstractModule {

  private final Env env;

  public EnvModule(Env env) {
    this.env = env;
  }

  @Override
  protected void configure() {
    bind(Env.class).toInstance(env);
  }
}
