package com.kooptick.jooptick.entity.integration;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.base.Objects;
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
  public boolean equals(Object o) {
    if (this == o) {
      return true;
    }
    if (o == null || getClass() != o.getClass()) {
      return false;
    }
    ImportRequest that = (ImportRequest) o;
    return Objects.equal(id, that.id);
  }

  @Override
  public int hashCode() {
    return Objects.hashCode(id);
  }

  @Override
  public int compareTo(ImportRequest o) {
    if (id.equals(o.id())) {
      return 0;
    }
    return ComparisonChain.start()
        .compare(created, o.created)
        .compare(id.value(), o.id.value())
        .result();
  }
}
