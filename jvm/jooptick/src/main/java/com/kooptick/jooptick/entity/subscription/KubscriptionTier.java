package com.kooptick.jooptick.entity.subscription;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.HasId;
import com.loopathena.scaffold.common.text.Text;
import java.util.Comparator;

public enum KubscriptionTier implements HasId<String> {
  BASIC,
  STARTER,
  PRO;

  private static final Comparator<KubscriptionTier> LOWEST_TO_HIGHEST_COMPARATOR =
      Comparator.comparingInt(KubscriptionTier::ordinal);

  private static final Comparator<KubscriptionTier> HIGHEST_TO_LOWEST_COMPARATOR =
      LOWEST_TO_HIGHEST_COMPARATOR.reversed();

  public static final ImmutableList<KubscriptionTier> HIGHEST_TO_LOWEST =
      ImmutableList.sortedCopyOf(HIGHEST_TO_LOWEST_COMPARATOR, ImmutableList.copyOf(values()));

  @Override
  public String toString() {
    return Text.toSentenceCase(name().toLowerCase());
  }

  @Override
  public String id() {
    return name();
  }
}
