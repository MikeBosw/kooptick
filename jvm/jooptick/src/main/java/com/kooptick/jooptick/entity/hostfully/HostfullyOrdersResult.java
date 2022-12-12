package com.kooptick.jooptick.entity.hostfully;

import com.google.common.collect.ImmutableList;

public sealed interface HostfullyOrdersResult extends HostfullyResult
    permits HostfullyOrders,
        HostfullyResult.Sentinel,
        HostfullyResult.Unfetched,
        HostfullyResult.Unsuccessful {
  default ImmutableList<HostfullyOrder> orElseNoOrders() {
    if (this instanceof HostfullyOrders orders) {
      return orders.orders();
    } else {
      return ImmutableList.of();
    }
  }
}
