package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.base.Preconditions.checkArgument;

import com.kooptick.jooptick.ktdb.KtdbEntities;
import com.loopathena.scaffold.common.text.Text;
import com.stripe.model.Price;
import io.soabase.recordbuilder.core.RecordBuilder;

public final class StripeEntities {
  private StripeEntities() {}

  @RecordBuilder
  public record PriceSpec(
      String productId,
      String priceName,
      int realtiesIncluded,
      int flatRateCents,
      int centsPerAdditional) {}

  public static PriceSpec from(KtdbEntities.KubscriptionTierDef def) {
    return PriceSpecBuilder.builder()
        .productId(StripeConstants.productId(def.id()))
        .priceName(Text.toSentenceCase(def.id().toString().toLowerCase()))
        .realtiesIncluded(def.realtiesIncluded())
        .flatRateCents(def.flatRateCents())
        .centsPerAdditional(def.centsPerAdditional())
        .build();
  }

  public static PriceSpec from(Price priceInStripe) {
    checkArgument(priceInStripe.getTiers().size() == 2);
    Price.Tier flat =
        priceInStripe.getTiers().stream()
            .filter(t -> t.getUnitAmount() == null || t.getUnitAmount() == 0)
            .findFirst()
            .orElseThrow();
    Price.Tier rate =
        priceInStripe.getTiers().stream()
            .filter(t -> t.getFlatAmount() == null || t.getFlatAmount() == 0)
            .findFirst()
            .orElseThrow();
    return PriceSpecBuilder.builder()
        .productId(priceInStripe.getProduct())
        .priceName(priceInStripe.getNickname())
        .realtiesIncluded(flat.getUpTo().intValue())
        .flatRateCents(flat.getFlatAmount().intValue())
        .centsPerAdditional(rate.getUnitAmount().intValue())
        .build();
  }
}
