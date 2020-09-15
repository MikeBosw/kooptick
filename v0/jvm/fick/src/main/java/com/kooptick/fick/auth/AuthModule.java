package com.kooptick.fick.auth;

import com.google.inject.AbstractModule;

public class AuthModule extends AbstractModule {
  @Override
  protected void configure() {
    bind(JwtParser.class).to(JwtParserImpl.class);
  }
}
