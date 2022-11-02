package com.kooptick.jooptick.ignite.stripe;

import com.google.inject.Injector;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.KooptianBuilder;
import com.kooptick.jooptick.entity.subscription.KooptianSubscription;
import com.kooptick.jooptick.entity.subscription.KooptianSubscriptionBuilder;
import com.kooptick.jooptick.entity.subscription.KooptianSubscriptionTier;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.AppEnvFlagz;
import com.loopathena.scaffold.common.init.Init;
import com.stripe.model.Subscription;
import java.util.Optional;
import java.util.UUID;

class StripeHttpManualTest {
  public static void main(String[] args) {
    Init.init(args);
    Injector injector = Modules.injector(AppEnvFlagz.env(), App.CLI_TOOL);
    var stripe = injector.getInstance(StripeHttp.class);
    Kooptian nobody = new Kooptian(new UUID(123, 456), "nobody@kooptick.com", "kooptian");
    Kooptian nola =
        new Kooptian(
            UUID.fromString("8137672d-7bbf-47bb-83b7-f5a6c6860feb"),
            "info@booknola.com",
            "kooptian");
    System.out.println(stripe.getCustomer(nobody));
    System.out.println(stripe.getCustomer(nola));
    Kooptian meWithout =
        new Kooptian(
            UUID.fromString("c0d1c2a0-eea1-40b3-8736-33a7456ddd9e"), "mb@kooptick.com", "admin");
    var meInStripe = stripe.getCustomer(meWithout);
    System.out.println(meInStripe);
    Kooptian me = KooptianBuilder.from(meWithout).withStripeCustomer(meInStripe);
    KooptianSubscription subscription =
        KooptianSubscriptionBuilder.builder()
            .kooptian(me)
            .tierActive(Optional.of(KooptianSubscriptionTier.STARTER))
            .lastStripeSubscriptionItemId(Optional.of("si_MiouE6ifDyWqI4"))
            .build();
    stripe.setTier(subscription, KooptianSubscriptionTier.PRO);
    Optional<Subscription> state = stripe.getCurrentSubscription(me);
    System.out.println(state);
  }
}
