package com.kooptick.jooptick.ignite.endpoint;

import javax.inject.Inject;
import javax.ws.rs.Path;

@Path("notify/stripe")
public final class JooptickKtgEndpointStripe extends JooptickKtgEndpoint {
  @Inject
  JooptickKtgEndpointStripe(Deps deps) {
    super(deps, KtgStripeEventInserted.class);
  }
}
