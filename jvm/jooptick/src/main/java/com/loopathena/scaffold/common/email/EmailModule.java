package com.loopathena.scaffold.common.email;

import com.google.inject.AbstractModule;
import javax.mail.Transport;

public final class EmailModule extends AbstractModule {
  @Override
  protected void configure() {
    bind(EmailTransport.class).toInstance(Transport::send);
  }
}
