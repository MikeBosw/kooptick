package com.kooptick.jooptick.entity;

import static com.google.common.base.Preconditions.checkArgument;

import java.util.UUID;

public record Client(
    UUID id,
    String firstName,
    String lastName,
    String email,
    String mailingAddress,
    String phoneNumber) {

  public Client cloneWithId(UUID id) {
    checkArgument(!id.equals(this.id), "clone must have new id");
    return new Client(id, firstName, lastName, email, mailingAddress, phoneNumber);
  }
}
