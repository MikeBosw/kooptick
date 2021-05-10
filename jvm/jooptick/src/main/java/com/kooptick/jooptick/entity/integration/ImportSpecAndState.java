package com.kooptick.jooptick.entity.integration;

import com.google.common.base.Objects;
import com.google.common.collect.ComparisonChain;

public record ImportSpecAndState(ImportSpec request, ImportState state, boolean succeededEver)
    implements Comparable<ImportSpecAndState> {
  @Override
  public int compareTo(ImportSpecAndState o) {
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
    ImportSpecAndState that = (ImportSpecAndState) o;
    return Objects.equal(request, that.request);
  }

  @Override
  public int hashCode() {
    return Objects.hashCode(request);
  }
}
