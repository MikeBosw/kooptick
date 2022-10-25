package com.kooptick.jooptick.ignite.endpoint;

import javax.inject.Inject;
import javax.ws.rs.Path;

@Path("notify/kooptian")
public final class JooptickKtgEndpointKooptian extends JooptickKtgEndpoint {
  @Inject
  JooptickKtgEndpointKooptian(Deps deps) {
    super(deps, KtgKooptianInserted.class);
  }
}
