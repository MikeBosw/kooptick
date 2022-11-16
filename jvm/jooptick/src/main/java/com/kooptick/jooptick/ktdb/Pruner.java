package com.kooptick.jooptick.ktdb;

public interface Pruner {
  record Pruning(int pruned, long remaining) {}

  Pruning pruneBookings(int maxRowsToDelete);
}
