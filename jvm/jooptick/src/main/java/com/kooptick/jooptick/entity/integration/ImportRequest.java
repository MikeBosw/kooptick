package com.kooptick.jooptick.entity.integration;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.ComparisonChain;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import java.time.Instant;
import java.util.Optional;

public record ImportRequest(
    ImportRequestId id,
    Instant created,
    Kooptian kooptian,
    Vendor vendor,
    Optional<HostfullyCredentials> credentialsHostfully)
    implements Comparable<ImportRequest> {
  public ImportRequest {
    checkArgument(credentialsHostfully.isPresent() == (vendor == Vendor.HOSTFULLY));
  }

  @Override
  public String toString() {
    return "%s[%s, %s, %s]"
        .formatted(getClass().getSimpleName(), kooptian.username(), id.value(), vendor);
  }

  @Override
  public int compareTo(ImportRequest o) {
    return ComparisonChain.start()
        .compare(created, o.created)
        .compare(id.value(), o.id.value())
        .result();
  }
}
