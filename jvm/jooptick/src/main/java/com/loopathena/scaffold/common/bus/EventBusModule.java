package com.loopathena.scaffold.common.bus;

import com.google.common.eventbus.EventBus;
import com.google.inject.AbstractModule;

public final class EventBusModule extends AbstractModule {

  @Override
  protected void configure() {
    bind(EventBus.class).toInstance(new EventBus());
  }
}
