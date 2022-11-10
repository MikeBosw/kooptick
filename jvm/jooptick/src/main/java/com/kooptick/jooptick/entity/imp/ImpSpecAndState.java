package com.kooptick.jooptick.entity.imp;

import com.google.common.base.Objects;
import com.google.common.collect.ComparisonChain;

public record ImpSpecAndState(ImpSpec request, ImpState state, boolean succeededEver)
    implements Comparable<ImpSpecAndState> {
  @Override
  public int compareTo(ImpSpecAndState o) {
    return ComparisonChain.start().compare(request, o.request).result();
  }

  @Override
  public boolean equals(Object o) {
    if (this == o) {
      return true;
    }
    if (o == null || getClass() != o.getClass()) {
      return false;
    }
    ImpSpecAndState that = (ImpSpecAndState) o;
    return Objects.equal(request, that.request);
  }

  @Override
  public int hashCode() {
    return Objects.hashCode(request);
  }

  public String toShortString() {
    return "ImpSpecAndState(request=%s, state=<...>, succeededEver=%s)"
        .formatted(request, succeededEver);
  }
}
