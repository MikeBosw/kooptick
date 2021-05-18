package com.kooptick.jooptick.entity.imp;

import com.google.common.collect.ImmutableList;

public record ImpHistory(ImmutableList<String> failures) {
  public ImpHistory() {
    this(ImmutableList.of());
  }

  public ImpHistory withFailure(String failure) {
    return new ImpHistory(ImmutableList.<String>builder().addAll(failures).add(failure).build());
  }
}
