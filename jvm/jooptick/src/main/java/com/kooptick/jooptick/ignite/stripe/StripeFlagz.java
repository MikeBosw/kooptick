package com.kooptick.jooptick.ignite.stripe;

import com.kooptick.jooptick.entity.subscription.KooptianSubscriptionTier;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.flags.Var;

import java.util.Optional;

public final class StripeFlagz {
  public static final Var<String> STRIPE_PRICE_ID_STARTER =
      Flags.env("JT_STRIPE_PRICE_ID_STARTER").value("");

  public static final Var<String> STRIPE_PRICE_ID_PRO =
      Flags.env("JT_STRIPE_PRICE_ID_PRO").value("");

  public static Optional<KooptianSubscriptionTier> getTier(String priceId) {
    return switch (priceId) {
      case String ignored && priceId.equals(STRIPE_PRICE_ID_STARTER.get()) -> Optional.of(KooptianSubscriptionTier.STARTER);
      case String ignored && priceId.equals(STRIPE_PRICE_ID_PRO.get()) -> Optional.of(KooptianSubscriptionTier.PRO);
      default -> Optional.empty();
    };
  }
}
