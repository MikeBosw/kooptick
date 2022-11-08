package com.kooptick.jooptick.ktdb;

import com.kooptick.jooptick.entity.subscription.KubscriptionTier;

public class KtdbEntities {
  private KtdbEntities() {}

  public record KubscriptionTierDef(
      KubscriptionTier id,
      Integer flatRateCents,
      Integer realtiesIncluded,
      Integer centsPerAdditional) {}
}
