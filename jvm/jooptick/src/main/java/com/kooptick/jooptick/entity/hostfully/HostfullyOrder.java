package com.kooptick.jooptick.entity.hostfully;

import com.google.gson.JsonObject;

public record HostfullyOrder(HostfullyOrderId id, HostfullyLeadId leadId, JsonObject blob) {
  public HostfullyOrder(JsonObject blob) {
    this(
        new HostfullyOrderId(blob.get("uid").getAsString()),
        new HostfullyLeadId(blob.get("leadUid").getAsString()),
        blob);
  }
}
