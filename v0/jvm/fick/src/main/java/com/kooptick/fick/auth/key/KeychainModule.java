package com.kooptick.fick.auth.key;

import com.google.inject.AbstractModule;

public class KeychainModule extends AbstractModule {

  @Override
  protected void configure() {
    bind(Keychain.class).to(KeychainImpl.class);
  }
}
