package com.kooptick.jooptick.ignite.alert;

import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.alert.Alerts;
import com.kooptick.jooptick.entity.alert.Event;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.process.Startup;
import com.loopathena.scaffold.common.thread.async.StateMachineLoop;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class JooptickIgniteAlerts {
  private final StateMachineLoop<Event.Ref> loop;
  private final AdminAlertSender alerts;

  @Inject
  JooptickIgniteAlerts(
      Startup startup,
      StateMachineLoop.Factory loops,
      AlertStateMachine machine,
      AdminAlertSender alerts) {
    startup.postscript("let admin know of app start", this::onStarted);
    loop = loops.create("alert-sender", machine);
    this.alerts = alerts;
  }

  public void start() {
    loop.start();
  }

  private void onStarted() {
    Alerts.builder()
        .severity(Alert.Severity.BENIGN)
        .affectingSomeone()
        .about("restarted just now")
        .saying("")
        .send(alerts);
  }
}
