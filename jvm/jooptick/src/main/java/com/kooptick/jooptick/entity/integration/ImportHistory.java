package com.kooptick.jooptick.entity.integration;

import com.google.common.collect.ImmutableList;

public record ImportHistory(ImmutableList<String> failures) {
  public ImportHistory() {
    this(ImmutableList.of());
  }

  public ImportHistory withFailure(String failure) {
    return new ImportHistory(ImmutableList.<String>builder().addAll(failures).add(failure).build());
  }
}
