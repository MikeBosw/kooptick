package com.kooptick.jooptick.ignite.alert;

import com.kooptick.jooptick.entity.alert.Event;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.thread.async.StateMachineLoop;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class JooptickIgniteAlerts {
  private final StateMachineLoop<Event.Ref> loop;

  @Inject
  JooptickIgniteAlerts(Ktdb ktdb, StateMachineLoop.Factory loops, AlertStateMachine machine) {
    loop = loops.create("alert", machine);
  }

  public void start() {
    loop.start();
  }
}
