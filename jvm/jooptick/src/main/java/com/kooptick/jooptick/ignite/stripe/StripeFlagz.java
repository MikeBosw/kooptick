package com.kooptick.jooptick.ignite.stripe;

import static com.google.api.client.util.Preconditions.checkState;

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
    if (priceId.equals(STRIPE_PRICE_ID_STARTER.get())) {
      return Optional.of(KooptianSubscriptionTier.STARTER);
    }
    if (priceId.equals(STRIPE_PRICE_ID_PRO.get())) {
      return Optional.of(KooptianSubscriptionTier.PRO);
    }
    return Optional.empty();
  }

  public static void checkStripeVarsDefined() throws IllegalStateException {
    checkState(!STRIPE_PRICE_ID_STARTER.get().isBlank(), "%s not defined", STRIPE_PRICE_ID_STARTER);
    checkState(!STRIPE_PRICE_ID_PRO.get().isBlank(), "%s not defined", STRIPE_PRICE_ID_PRO);
  }

  public static String getPriceId(KooptianSubscriptionTier tier) {
    return switch (tier) {
      case STARTER -> STRIPE_PRICE_ID_STARTER.get();
      case PRO -> STRIPE_PRICE_ID_PRO.get();
    };
  }
}
