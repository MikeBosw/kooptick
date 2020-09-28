package com.kooptick.jooptick.entity.integration;

import com.google.common.collect.ComparisonChain;

public record ImportRequestState(ImportRequest request, ImportState state)
    implements Comparable<ImportRequestState> {
  @Override
  public int compareTo(ImportRequestState o) {
    return ComparisonChain.start().compare(request, o.request).result();
  }
}
