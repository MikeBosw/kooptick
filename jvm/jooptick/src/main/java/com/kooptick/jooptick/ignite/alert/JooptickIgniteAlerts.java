package com.kooptick.jooptick.ignite.alert;

import com.kooptick.jooptick.entity.alert.Event;
import com.loopathena.scaffold.common.process.Startup;
import com.loopathena.scaffold.common.thread.async.StateMachineLoop;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class JooptickIgniteAlerts {
  private final StateMachineLoop<Event.Ref> loop;

  @Inject
  JooptickIgniteAlerts(Startup startup, StateMachineLoop.Factory loops, AlertStateMachine machine) {
    startup.postscript("let admin know of app start", this::onStarted);
    loop = loops.create("alert-sender", machine);
  }

  public void start() {
    loop.start();
  }

  private void onStarted() {}
}
