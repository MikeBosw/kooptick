package com.kooptick.fick.main;

import com.kooptick.fick.bootstrap.Flags;
import com.kooptick.fick.bootstrap.Modules;
import com.kooptick.fick.common.Env;
import java.io.IOException;
import java.util.Arrays;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;
import org.glassfish.grizzly.http.server.HttpServer;

/** Extend this class and then call {@link #run} from your main method. */
@Singleton
public abstract class ServerMain {

  @FlagInfo(name = "env", help = "One of: PROD, TEST")
  private static final Flag<String> ENV =
      Flagz.valueOf("PROD")
          .withValidator(
              s -> Arrays.stream(Env.values()).map(Env::name).anyMatch(s::equalsIgnoreCase));

  private final HttpServer server;

  @Inject
  protected ServerMain(HttpServer server) {
    this.server = server;
  }

  public static <T extends ServerMain> void run(String[] args, Class<T> caller) throws Exception {
    Flags.initFlagz(args);
    Modules.injector(Env.valueOf(ENV.get())).getInstance(caller).start();
  }

  final void start() throws IOException {
    initBeforeServerStart();
    server.start();
    Runtime.getRuntime().addShutdownHook(new Thread(server::shutdownNow, "shutdown-hook"));
  }

  protected abstract void initBeforeServerStart();
}
