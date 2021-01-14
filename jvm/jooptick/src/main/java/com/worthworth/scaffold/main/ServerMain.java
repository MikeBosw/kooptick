package com.worthworth.scaffold.main;

import static com.google.common.base.Preconditions.checkState;

import com.worthworth.scaffold.bootstrap.Modules;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.EnvFlagz;
import com.worthworth.scaffold.common.flags.Flags;
import com.worthworth.scaffold.common.logging.Logging;
import java.io.IOException;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.glassfish.grizzly.http.server.HttpServer;

/** Extend this class and then call {@link #run} from your main method. */
@Singleton
public abstract class ServerMain {

  private static final Object lock = new Object();
  private static ServerMain main;
  private final HttpServer server;

  @Inject
  protected ServerMain(HttpServer server) {
    this.server = server;
  }

  public static <T extends ServerMain> void run(String[] args, Class<T> caller, App app)
      throws Exception {
    synchronized (lock) {
      checkState(main == null, "already started using %s", main);
      Logging.setFormat(caller);
      Flags.initFlagz(args);
      main = Modules.injector(EnvFlagz.env(), app).getInstance(caller);
    }
    main.start();
  }

  final void start() throws IOException {
    initBeforeServerStart();
    if (!skipHttpStart()) {
      server.start();
    }
    Runtime.getRuntime().addShutdownHook(new Thread(server::shutdownNow, "shutdown-hook"));
    Runtime.getRuntime().addShutdownHook(new Thread(this::stop, "shutdown-hook"));
  }

  protected abstract void stop();

  protected abstract void initBeforeServerStart();

  protected boolean skipHttpStart() {
    return false;
  }
}
