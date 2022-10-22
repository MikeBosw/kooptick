package com.kooptick.jooptick.entity.subscription;

import java.util.Optional;

public enum KooptianSubscriptionTier {
  STARTER,
  PRO;

  public boolean isSuperiorTo(Optional<KooptianSubscriptionTier> other) {
    return other.isEmpty() || (this == PRO && other.get() == STARTER);
  }
}
