package com.kooptick.fick.entity.event;

import static com.google.common.base.Preconditions.checkNotNull;

import com.kooptick.fick.entity.HoomBookingId;
import com.kooptick.fick.entity.HostfullyLead;
import com.kooptick.fick.entity.HostfullyOrder;

/**
 * Indicates that a booking was unfucked. That is, we have mapped the Hostfully id for the booking's
 * scheduling info to the Hostfully id for the booking's financial info.
 */
public final class HostfullyBookingUnfucked implements EventBusEvent {

  private final HoomBookingId bookingId;
  private final HostfullyOrder order;
  private final HostfullyLead lead;

  public HostfullyBookingUnfucked(HoomBookingId id, HostfullyOrder order, HostfullyLead lead) {
    checkNotNull(id);
    checkNotNull(order);
    checkNotNull(lead);
    this.bookingId = id;
    this.order = order;
    this.lead = lead;
  }

  public HostfullyOrder getOrder() {
    return order;
  }

  public HostfullyLead getLead() {
    return lead;
  }

  public HoomBookingId getBookingId() {
    return bookingId;
  }
}
