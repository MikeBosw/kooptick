package com.loopathena.scaffold.main;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.flogger.FluentLogger;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.AppEnvFlagz;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.http.server.HttpServer;
import com.loopathena.scaffold.common.init.Init;
import com.loopathena.scaffold.common.logging.Logging;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.process.Startup;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Supplier;
import java.util.logging.Level;
import javax.inject.Inject;
import javax.inject.Singleton;

/** Extend this class and then call {@link #run} from your main method. */
@Singleton
public abstract class ServerMain {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final Object lock = new Object();
  private static ServerMain main;
  private final HttpServer server;
  private final Startup startup;
  private final Shutdown shutdown;
  private static final AtomicReference<String> logPrefix = new AtomicReference<>();

  @Inject
  protected ServerMain(HttpServer server, Startup startup, Shutdown shutdown) {
    this.server = server;
    this.startup = startup;
    this.shutdown = shutdown;
  }

  /** Must be called <b>prior</b> to {@link #run}. Prepends the given string to all log messages. */
  protected static void setLogPrefix(String prefix) {
    logPrefix.set(prefix);
  }

  /**
   * Calls {@link Logging#setFormat(Class[])} on the caller class, then {@link Flags#initFlagz},
   * then Guice-instantiates the caller class, then calls {@link #start}. If you don't want the HTTP
   * server to be started, override {@link #skipHttpStart}.
   *
   * @param app a supplier rather than a constant because flagz can thus be used to determine which
   *     app this is.
   */
  public static <T extends ServerMain> void run(String[] args, Class<T> caller, Supplier<App> app) {
    Thread.currentThread()
        .setUncaughtExceptionHandler(
            (t, e) -> {
              logger.atSevere().withCause(e).log("uncaught exception in main");
              logger.atSevere().withCause(e.getCause()).log("cause of uncaught exception in main");
            });
    Optional<String> logPrefix =
        Optional.ofNullable(ServerMain.logPrefix.get()).filter(s -> !s.trim().isEmpty());
    synchronized (lock) {
      checkState(main == null, "already started using %s", main);
      Init.init(args, Level.INFO, logPrefix);
      main = Modules.injector(AppEnvFlagz.env(), app.get()).getInstance(caller);
    }
    main.start();
  }

  final void start() {
    shutdown.addCeremony("stop %s".formatted(this), this::stop);
    try {
      initBeforeServerStart();
      startup.init();
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("error on startup; shutting down");
      shutdown.initiate();
      return;
    }
    if (!skipHttpStart()) {
      shutdown.addCeremony("stop the HTTP server", server::stop);
      server.start();
    }
    shutdown.installAndLockCeremonies();
  }

  /** Executed synchronously prior to starting the app. {@link Startup#init} runs just after. */
  protected abstract void initBeforeServerStart();

  protected abstract void stop();

  protected boolean skipHttpStart() {
    return false;
  }

  @Override
  public String toString() {
    return this.getClass().getSimpleName();
  }
}
