package com.kooptick.jooptick.entity.hostfully;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.HasId;

public record HostfullyOrders(ImmutableList<HostfullyOrder> orders)
    implements HostfullyOrdersResult {
  public HostfullyOrders {
    orders = ImmutableList.sortedCopyOf(HasId::compare, orders);
  }
}
