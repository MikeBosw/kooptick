package com.bosworth.michael;

import com.bosworth.michael.main.ServerMain;
import javax.inject.Inject;
import org.glassfish.grizzly.http.server.HttpServer;

public class FooBar extends ServerMain {

  @Inject
  FooBar(HttpServer server) {
    super(server);
  }

  public static void main(String[] args) throws Exception {
    ServerMain.run(args, FooBar.class);
  }

  @Override
  protected void initBeforeServerStart() {}
}
