package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.base.Objects;
import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonObject;
import com.kooptick.jooptick.entity.HasId;
import com.worthworth.scaffold.common.json.ImmutableJsonObject;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Optional;
import java.util.UUID;

public record HostfullyOwner(
    HostfullyOwnerId id,
    Optional<BigDecimal> managementRate,
    com.worthworth.scaffold.common.json.ImmutableJsonObject blob)
    implements HasId<HostfullyOwnerId> {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  public HostfullyOwner {
    checkArgument(id.value().equals(UUID.fromString(blob.get("uid").getAsString())));
  }

  public HostfullyOwner(ImmutableJsonObject blob) {
    this(
        new HostfullyOwnerId(blob.get("uid").getAsString()),
        getCommissionRate(blob.getAsJsonObject()),
        blob);
  }

  private static Optional<BigDecimal> getCommissionRate(JsonObject blob) {
    if (blob.has("commissionRate")) {
      return Optional.of(
          BigDecimal.valueOf(100)
              .subtract(blob.get("commissionRate").getAsBigDecimal())
              .divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP));
    }
    return Optional.empty();
  }

  @Override
  public boolean equals(Object o) {
    if (this == o) {
      return true;
    }
    if (o == null || getClass() != o.getClass()) {
      return false;
    }
    HostfullyOwner that = (HostfullyOwner) o;
    boolean equal = Objects.equal(id, that.id);
    if (equal && !blob.equals(that.blob)) {
      logger.atWarning().log("owners with same uid had different json: %s and %s", blob, that.blob);
    }
    return equal;
  }

  @Override
  public int hashCode() {
    return Objects.hashCode(id);
  }
}
