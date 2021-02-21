package com.kooptick.jooptick;

import com.kooptick.jooptick.ignite.JooptickLaunchManager;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.main.ServerMain;
import javax.inject.Inject;
import org.glassfish.grizzly.http.server.HttpServer;

/**
 * Launches one-off instances of Jooptick, either in response to a Kooptian's data refresh request,
 * because it's been 24 hours since the last refresh, or as part of a Kooptian's first-time sign-up.
 */
final class JooptickIgnite extends ServerMain {

  private final JooptickLaunchManager scheduler;

  @Inject
  JooptickIgnite(HttpServer server, JooptickLaunchManager scheduler) {
    super(server);
    this.scheduler = scheduler;
  }

  @Override
  protected void stop() {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  @Override
  protected void initBeforeServerStart() {
    this.scheduler.start();
  }

  @Override
  protected boolean skipHttpStart() {
    // Inhibit HTTP service because we are separating all user-facing HTTP endpoints into its own
    // process, Fooptick, which serves as our cloud functions. Or some of our cloud functions, at
    // least. We use actual cloud functions for triggering integration runs.
    return true;
  }

  public static void main(String[] args) throws Exception {
    ServerMain.run(args, Jooptick.class, App.JOOPTICK_IGNITE);
  }
}
