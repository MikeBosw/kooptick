package com.kooptick.fick.main;

import com.kooptick.fick.bootstrap.Flags;
import com.kooptick.fick.bootstrap.Modules;
import com.kooptick.fick.common.EnvFlagz;
import java.io.IOException;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.glassfish.grizzly.http.server.HttpServer;

/** Extend this class and then call {@link #run} from your main method. */
@Singleton
public abstract class ServerMain {

  private final HttpServer server;

  @Inject
  protected ServerMain(HttpServer server) {
    this.server = server;
  }

  public static <T extends ServerMain> void run(String[] args, Class<T> caller) throws Exception {
    Flags.initFlagz(args);
    Modules.injector(EnvFlagz.env()).getInstance(caller).start();
  }

  final void start() throws IOException {
    initBeforeServerStart();
    server.start();
    Runtime.getRuntime().addShutdownHook(new Thread(server::shutdownNow, "shutdown-hook"));
  }

  protected abstract void initBeforeServerStart();
}
