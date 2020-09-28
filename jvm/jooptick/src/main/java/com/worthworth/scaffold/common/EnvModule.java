package com.worthworth.scaffold.common;

import com.google.inject.AbstractModule;

public class EnvModule extends AbstractModule {

  private final Env env;
  private final App app;

  public EnvModule(Env env, App app) {
    this.app = app;
    this.env = env;
  }

  @Override
  protected void configure() {
    bind(Env.class).toInstance(env);
    bind(App.class).toInstance(app);
  }
}
