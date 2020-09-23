package com.kooptick.jooptick.entity.hostfully;

import com.google.gson.JsonObject;

public record HostfullyLead(HostfullyLeadId id, JsonObject blob) {
  public HostfullyLead(JsonObject blob) {
    this(new HostfullyLeadId(blob.get("uid").getAsString()), blob);
  }
}
