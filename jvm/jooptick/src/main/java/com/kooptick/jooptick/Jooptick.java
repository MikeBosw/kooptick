/*
 * Copyright notice: this file is an altered copy of Chutzpah Boi LLC's "Scaffold" software.
 *
 * For license details, see: jvm/jooptick/src/main/java/com/worthworth/scaffold/LICENSE.md
 */
package com.kooptick.jooptick;

import com.kooptick.jooptick.ignite.JooptickIgniteBot;
import com.kooptick.jooptick.integration.JooptickImportBot;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.process.Shutdown;
import com.worthworth.scaffold.main.ServerMain;
import javax.inject.Inject;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;
import org.glassfish.grizzly.http.server.HttpServer;

public final class Jooptick extends ServerMain {
  @FlagInfo(name = "ignite", help = "if true, run Jooptick Ignite instead of regular Jooptick")
  private static final Flag<Boolean> IGNITE = Flagz.valueOf(false);

  private final JooptickImportBot importBot;
  private final JooptickIgniteBot igniteBot;

  @Inject
  Jooptick(
      HttpServer server,
      Shutdown shutdown,
      JooptickImportBot importBot,
      JooptickIgniteBot igniteBot) {
    super(server, shutdown);
    this.importBot = importBot;
    this.igniteBot = igniteBot;
  }

  public static void main(String[] args) throws Exception {
    ServerMain.run(args, Jooptick.class, App.JOOPTICK);
  }

  @Override
  protected void initBeforeServerStart() {
    if (IGNITE.get()) {
      igniteBot.start();
    } else {
      importBot.start();
    }
  }

  @Override
  protected void stop() {
    if (IGNITE.get()) {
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
    return IGNITE.get() || !importBot.oneOffMode();
  }
}
