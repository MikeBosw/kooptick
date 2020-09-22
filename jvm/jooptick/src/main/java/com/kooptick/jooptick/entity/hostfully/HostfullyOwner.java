package com.kooptick.jooptick.entity.hostfully;

import com.google.gson.JsonObject;

public record HostfullyOwner(JsonObject blob) {
  public HostfullyOwnerId id() {
    return new HostfullyOwnerId(blob.get("uid").getAsString());
  }
}
