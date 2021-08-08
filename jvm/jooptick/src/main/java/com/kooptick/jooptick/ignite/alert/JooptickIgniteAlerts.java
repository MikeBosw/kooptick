package com.kooptick.jooptick.ignite.alert;

import com.kooptick.jooptick.entity.alert.KooptianEvent;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.thread.async.StateMachineLoop;
import java.util.stream.Stream;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class JooptickIgniteAlerts {
  private final StateMachineLoop<KooptianEvent.Ref> loop;
  private final Ktdb ktdb;

  @Inject
  JooptickIgniteAlerts(StateMachineLoop.Factory loops, AlertStateMachine machine, Ktdb ktdb) {
    this.ktdb = ktdb;
    loop = loops.create("alert", machine, this::pollUnreportedEvents);
  }

  public void start() {
    loop.start();
  }

  private Stream<KooptianEvent.Ref> pollUnreportedEvents() {
    return ktdb.getUnreportedKooptianAlerts().entries().stream()
        .map(e -> new KooptianEvent.Ref(e.getKey(), e.getValue().id()));
  }
}
