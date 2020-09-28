package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.base.Objects;
import com.google.gson.JsonObject;

public record HostfullyOwner(HostfullyOwnerId id, JsonObject blob) {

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
    return Objects.equal(id, that.id);
  }

  @Override
  public int hashCode() {
    return Objects.hashCode(id);
  }
}
