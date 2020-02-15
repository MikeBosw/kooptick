package com.kooptick.fick.entity.event;

import com.google.common.collect.ImmutableSet;
import com.kooptick.fick.entity.HoomBooking;
import java.util.Collection;

/**
 * Indicates that a booking was unfucked. That is, we have mapped the Hostfully id for the booking's
 * scheduling info to the Hostfully id for the booking's financial info.
 */
public final class HoomBookingsFetchedOrStored implements EventBusEvent {

  private final ImmutableSet<HoomBooking> bookings;

  public HoomBookingsFetchedOrStored(Collection<HoomBooking> bookings) {
    this.bookings = ImmutableSet.copyOf(bookings);
  }

  public ImmutableSet<HoomBooking> getBookings() {
    return bookings;
  }
}
