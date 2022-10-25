package com.kooptick.jooptick.ignite.endpoint;

import com.google.gson.Gson;
import javax.inject.Inject;
import javax.ws.rs.Path;

@Path("notify/subscription")
public final class JooptickKtgEndpointSubscription extends JooptickKtgEndpoint {
  @Inject
  JooptickKtgEndpointSubscription(Deps deps, Gson gson) {
    super(deps, KtgSubscriptionUpserted.class);
  }
}
