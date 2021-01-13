package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.base.Objects;
import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonObject;
import com.kooptick.jooptick.entity.HasId;

public record HostfullyOwner(HostfullyOwnerId id, JsonObject blob)
    implements HasId<HostfullyOwnerId> {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  public HostfullyOwner {
    checkArgument(id.value().equals(blob.get("uid").getAsString()));
  }

  public HostfullyOwner(JsonObject blob) {
    this(new HostfullyOwnerId(blob.get("uid").getAsString()), blob);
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
