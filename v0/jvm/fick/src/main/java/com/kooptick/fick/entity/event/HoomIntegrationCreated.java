package com.kooptick.fick.entity.event;

import com.kooptick.fick.entity.HoomIntegrationForJson;
import com.kooptick.fick.entity.User;

public final class HoomIntegrationCreated implements EventBusEvent {

  private final User user;
  private final HoomIntegrationForJson integration;

  public HoomIntegrationCreated(User user, HoomIntegrationForJson integration) {
    this.user = user;
    this.integration = integration;
  }

  public HoomIntegrationForJson getIntegration() {
    return integration;
  }

  public User getUser() {
    return user;
  }
}
