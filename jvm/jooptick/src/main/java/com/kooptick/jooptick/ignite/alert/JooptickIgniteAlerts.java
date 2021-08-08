package com.kooptick.jooptick.ignite.alert;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.entity.alert.KooptianEvent;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.thread.async.StateMachineLoop;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class JooptickIgniteAlerts {
  private final StateMachineLoop<KooptianEvent.Ref> loop;
  private final Ktdb ktdb;

  @Inject
  JooptickIgniteAlerts(
      Ktdb ktdb,
      StateMachineLoop.Factory loops,
      AlertStateMachine machine,
      AdminAlertSender sender) {
    this.ktdb = ktdb;
    loop = loops.create("alert", machine, this::pollUnreportedEvents);
    sender.init();
  }

  public void start() {
    loop.start();
  }

  private ImmutableList<KooptianEvent.Ref> pollUnreportedEvents() {
    return ktdb.getUnreportedKooptianAlerts().entries().stream()
        .map(e -> new KooptianEvent.Ref(e.getKey(), e.getValue().id()))
        .collect(toImmutableList());
  }
}
