package com.kooptick.jooptick.entity.subscription;

import com.kooptick.jooptick.entity.HasId;
import com.loopathena.scaffold.common.text.Text;
import java.util.Optional;

public enum KubscriptionTier implements HasId<String> {
  STARTER,
  PRO;

  public boolean isSuperiorTo(Optional<KubscriptionTier> other) {
    return other.isEmpty() || (this == PRO && other.get() == STARTER);
  }

  @Override
  public String toString() {
    return Text.toSentenceCase(name().toLowerCase());
  }

  @Override
  public String id() {
    return name();
  }
}
