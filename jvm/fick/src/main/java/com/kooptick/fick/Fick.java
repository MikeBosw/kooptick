package com.kooptick.fick;

import com.kooptick.fick.main.ServerMain;
import javax.inject.Inject;
import org.glassfish.grizzly.http.server.HttpServer;

public class Fick extends ServerMain {

  @Inject
  Fick(HttpServer server) {
    super(server);
  }

  public static void main(String[] args) throws Exception {
    ServerMain.run(args, Fick.class);
  }

  @Override
  protected void initBeforeServerStart() {}
}
