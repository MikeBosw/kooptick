/*
 * Copyright notice: this file is an altered copy of Loop Athena LLC's "Scaffold" software.
 *
 * For license details, see: jvm/jooptick/src/main/java/com/worthworth/scaffold/LICENSE.md
 */
package com.kooptick.jooptick;

import com.google.common.base.Charsets;
import com.google.common.hash.Hashing;
import com.kooptick.jooptick.alert.KtdbAlertWriterInit;
import com.kooptick.jooptick.flagz.JooptickFlagz;
import com.kooptick.jooptick.ignite.JooptickIgniteBot;
import com.kooptick.jooptick.imp.JooptickImpBot;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.http.server.HttpServer;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.process.Startup;
import com.loopathena.scaffold.main.ServerMain;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class Jooptick extends ServerMain {
  private final JooptickImpBot importBot;
  private final JooptickIgniteBot igniteBot;
  private final KtdbAlertWriterInit alerter;

  @Inject
  Jooptick(
      HttpServer server,
      Startup startup,
      Shutdown shutdown,
      JooptickImpBot importBot,
      JooptickIgniteBot igniteBot,
      KtdbAlertWriterInit alerter) {
    super(server, startup, shutdown);
    this.importBot = importBot;
    this.igniteBot = igniteBot;
    this.alerter = alerter;
  }

  public static void main(String[] args) throws Exception {
    if (Optional.ofNullable(System.getenv("PREPEND_PROC_ID")).orElse("").equalsIgnoreCase("true")) {
      setLogPrefix(
          STR."proc=\{
              Hashing.sha256()
                  .hashString(STR."\{System.currentTimeMillis()}", Charsets.UTF_8)
                  .toString()
                  .substring(0, 8)}");
    }
    ServerMain.run(args, Jooptick.class, Jooptick::getAppFromFlag);
  }

  private static App getAppFromFlag() {
    return JooptickFlagz.IGNITE.get() ? App.JOOPTICK_IGNITE : App.JOOPTICK_IMP;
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
