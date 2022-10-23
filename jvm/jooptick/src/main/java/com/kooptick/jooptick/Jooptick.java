/*
 * Copyright notice: this file is an altered copy of Loop Athena LLC's "Scaffold" software.
 *
 * For license details, see: jvm/jooptick/src/main/java/com/worthworth/scaffold/LICENSE.md
 */
package com.kooptick.jooptick;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.flagz.JooptickFlagz;
import com.kooptick.jooptick.ignite.JooptickIgniteBot;
import com.kooptick.jooptick.imp.JooptickImpBot;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.http.server.HttpServer;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.main.ServerMain;
import javax.inject.Inject;

public final class Jooptick extends ServerMain {
  private static final FluentLogger logger = forEnclosingClass();
  private final JooptickImpBot importBot;
  private final JooptickIgniteBot igniteBot;
  private final AdminAlertSender alerter;

  @Inject
  Jooptick(
      HttpServer server,
      Shutdown shutdown,
      JooptickImpBot importBot,
      JooptickIgniteBot igniteBot,
      AdminAlertSender alerter) {
    super(server, shutdown);
    this.importBot = importBot;
    this.igniteBot = igniteBot;
    this.alerter = alerter;
  }

  public static void main(String[] args) throws Exception {
    ServerMain.run(args, Jooptick.class, App.JOOPTICK);
  }

  @Override
  protected void initBeforeServerStart() {
    alerter.init();
    if (JooptickFlagz.IGNITE.get()) {
      igniteBot.start();
    } else {
      importBot.start();
    }
  }

  @Override
  protected void stop() {
    if (JooptickFlagz.IGNITE.get()) {
      igniteBot.stop();
    } else {
      importBot.stop();
    }
  }
}
