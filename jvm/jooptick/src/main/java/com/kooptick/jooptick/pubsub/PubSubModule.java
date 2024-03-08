package com.kooptick.jooptick.pubsub;

import com.google.inject.AbstractModule;
import com.loopathena.scaffold.common.gcp.GPubSub;

public class PubSubModule extends AbstractModule {
  @Override
  protected void configure() {
    bind(GPubSub.class).toInstance(new GPubSub("kooptick"));
  }
}
