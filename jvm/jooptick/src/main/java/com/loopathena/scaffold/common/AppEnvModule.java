package com.loopathena.scaffold.common;

import com.google.inject.AbstractModule;

public class AppEnvModule extends AbstractModule {

  private final Env env;
  private final App app;

  public AppEnvModule(Env env, App app) {
    this.app = app;
    this.env = env;
  }

  @Override
  protected void configure() {
    bind(Env.class).toInstance(env);
    bind(App.class).toInstance(app);
  }
}
