package com.kooptick.jooptick.entity.hostfully;

import com.google.gson.JsonObject;

public record HostfullyAgency(JsonObject blob, HostfullyAgencyId id) {
  public HostfullyAgency(JsonObject blob) {
    this(blob, new HostfullyAgencyId(blob.get("uid").getAsString()));
  }
}
