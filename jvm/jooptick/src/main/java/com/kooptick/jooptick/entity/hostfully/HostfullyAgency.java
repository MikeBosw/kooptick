package com.kooptick.jooptick.entity.hostfully;

import com.google.gson.JsonObject;

public record HostfullyAgency(JsonObject blob) {
  public HostfullyAgencyId id() {
    return new HostfullyAgencyId(blob.get("uid").getAsString());
  }
}
