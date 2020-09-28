package com.kooptick.jooptick.ktdb;

import com.kooptick.jooptick.entity.Booking;
import com.kooptick.jooptick.entity.hostfully.HostfullyLead;
import com.kooptick.jooptick.entity.hostfully.HostfullyOrder;
import java.util.Optional;

final class FromDb {
  record BookingHostfully(Booking booking, HostfullyLead lead, Optional<HostfullyOrder> order) {}
}
