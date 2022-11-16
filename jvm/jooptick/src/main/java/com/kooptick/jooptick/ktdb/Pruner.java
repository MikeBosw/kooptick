package com.kooptick.jooptick.ktdb;

public interface Pruner {
  Prune pruneBookings(int maxRowsToDelete);
}
