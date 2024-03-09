package com.kooptick.jooptick.entity;

import static com.google.common.base.Preconditions.checkArgument;

import io.soabase.recordbuilder.core.RecordBuilder;
import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

@RecordBuilder
public record Client(
    UUID id,
    String firstName,
    String lastName,
    String email,
    String mailingAddress,
    String phoneNumber,
    Optional<BigDecimal> commissionRate,
    boolean disabledByVendor) {

  public Client {
    commissionRate = commissionRate.map(BigDecimal::stripTrailingZeros);
  }

  public Client cloneWithId(UUID id) {
    checkArgument(!id.equals(this.id), "clone must have new id");
    return new Client(
        id,
        firstName,
        lastName,
        email,
        mailingAddress,
        phoneNumber,
        commissionRate,
        disabledByVendor);
  }
}
