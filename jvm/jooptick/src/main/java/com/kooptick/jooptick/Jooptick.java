/*
 * Copyright notice: this file is an altered copy of Loop Athena LLC's "Scaffold" software.
 *
 * For license details, see: jvm/jooptick/src/main/java/com/worthworth/scaffold/LICENSE.md
 */
package com.kooptick.jooptick;

import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.flagz.JooptickFlagz;
import com.kooptick.jooptick.ignite.JooptickIgniteBot;
import com.kooptick.jooptick.imp.JooptickImpBot;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.http.server.HttpServer;
import com.worthworth.scaffold.common.process.Shutdown;
import com.worthworth.scaffold.main.ServerMain;
import javax.inject.Inject;

public final class Jooptick extends ServerMain {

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

  @Override
  protected boolean skipHttpStart() {
    /*
     Normally we inhibit HTTP service because Kooptian-facing APIs should be initiated via Hasura,
     never over the internet. As for our non-Kooptian-facing services, they can be launched directly
     using cron or equivalent.

     One exception to this would be Jooptick running in one-off mode, which launches as a Cloud Run
     instance and thus - because Cloud Runs can *only* be triggered via HTTP request - serves HTTP.
     (Internally, though, not over the internet.)
    */
    return JooptickFlagz.IGNITE.get();
  }
}
