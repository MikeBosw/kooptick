package com.kooptick.jooptick.entity.hostfully;

import com.google.common.collect.ImmutableList;
import java.util.Optional;

/** The parts of Hostfully's booking blobs that can make a difference of concern to Kooptick. */
public record HostfullyBookingNormalized(
    String checkIn,
    String checkOut,
    HostfullyGuest guest,
    Optional<String> status,
    Optional<Integer> guestPaymentCentsImaginary,
    ImmutableList<HostfullyFee> fees,
    String platform) {

  public record HostfullyGuest(Optional<String> firstName, Optional<String> lastName) {}

  public record HostfullyFee(String name, Integer cents) {}
}
