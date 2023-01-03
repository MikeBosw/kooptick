package com.kooptick.jooptick.ktdb;

public interface Pruner {
  Prune pruneBookings(int maxRowsToDelete);

  Prune pruneHostfullyBookingLeads(int maxRowsToDelete);

  Prune pruneHostfullyBookingOrders(int maxRowsToDelete);
}
