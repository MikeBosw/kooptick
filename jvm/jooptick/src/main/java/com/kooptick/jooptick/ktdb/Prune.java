package com.kooptick.jooptick.ktdb;

import java.util.UUID;

public record Prune(int pruned, long remaining) {
  public long total() {
    return pruned + remaining;
  }

  record Revision(UUID id, long revision) {}
}
