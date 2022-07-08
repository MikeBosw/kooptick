package com.kooptick.jooptick.ignite.alert;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.entity.alert.KooptianEvent;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.thread.async.StateMachineLoop;
import java.time.Duration;
import java.util.concurrent.TimeUnit;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class JooptickIgniteAlerts {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final StateMachineLoop<KooptianEvent.Ref> loop;
  private final Ktdb ktdb;

  @Inject
  JooptickIgniteAlerts(
      Ktdb ktdb,
      StateMachineLoop.Factory loops,
      AlertStateMachine machine,
      AdminAlertSender sender) {
    this.ktdb = ktdb;
    loop = loops.create("alert", machine, this::pollUnreportedEvents, Duration.ofSeconds(5));
    sender.init();
  }

  private ImmutableList<KooptianEvent.Ref> pollUnreportedEvents() {
    ImmutableList<KooptianEvent.Ref> events =
        ktdb.getUnreportedKooptianAlerts().entries().stream()
            .map(e -> new KooptianEvent.Ref(e.getKey(), e.getValue().id()))
            .collect(toImmutableList());
    if (events.isEmpty()) {
      logger.atInfo().atMostEvery(5, TimeUnit.MINUTES).log("no unreported events");
    } else {
      logger.atInfo().atMostEvery(1, TimeUnit.MINUTES).log("unreported events: %s", events);
    }
    return events;
  }

  public void start() {
    loop.start();
  }
}
