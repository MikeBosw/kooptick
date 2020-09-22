package com.kooptick.jooptick.entity.hostfully;

import com.google.gson.JsonObject;

public record HostfullyLead(JsonObject blob) {
  public HostfullyLeadId id() {
    return new HostfullyLeadId(blob.get("uid").getAsString());
  }
}
