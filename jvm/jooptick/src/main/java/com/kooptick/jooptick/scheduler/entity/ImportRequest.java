package com.kooptick.jooptick.scheduler.entity;

import static com.google.common.base.Preconditions.checkArgument;

import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import java.time.Instant;
import java.util.Optional;

public record ImportRequest(
    ImportRequestId id,
    Instant created,
    Kooptian user,
    Vendor vendor,
    Optional<ImportCredentialsHostfully> credentialsHostfully) {
  public ImportRequest {
    checkArgument(credentialsHostfully.isPresent() == (vendor == Vendor.HOSTFULLY));
  }
}
