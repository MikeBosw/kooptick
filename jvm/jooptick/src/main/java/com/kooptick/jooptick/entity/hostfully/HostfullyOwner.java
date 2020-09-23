package com.kooptick.jooptick.entity.hostfully;

import com.google.gson.JsonObject;

public record HostfullyOwner(HostfullyOwnerId id, JsonObject blob) {
  public HostfullyOwner(JsonObject blob) {
    this(new HostfullyOwnerId(blob.get("uid").getAsString()), blob);
  }
}
