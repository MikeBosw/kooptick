package com.kooptick.jooptick.entity.integration;

import com.google.common.base.Objects;
import com.google.common.collect.ComparisonChain;
import java.time.Instant;
import java.util.Optional;

public record ImportRequestState(
    ImportRequest request,
    ImportState state,
    boolean succeededEver,
    Optional<Instant> lastVendorFetch,
    Optional<Instant> lastImportAttempt)
    implements Comparable<ImportRequestState> {
  @Override
  public int compareTo(ImportRequestState o) {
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
    ImportRequestState that = (ImportRequestState) o;
    return Objects.equal(request, that.request);
  }

  @Override
  public int hashCode() {
    return Objects.hashCode(request);
  }
}
