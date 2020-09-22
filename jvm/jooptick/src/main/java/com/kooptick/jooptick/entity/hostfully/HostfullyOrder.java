package com.kooptick.jooptick.entity.hostfully;

import com.google.gson.JsonObject;

public record HostfullyOrder(JsonObject blob) {
  public HostfullyOrderId id() {
    return new HostfullyOrderId(blob.get("uid").getAsString());
  }

  public HostfullyLeadId leadId() {
    return new HostfullyLeadId(blob.get("leadUid").getAsString());
  }
}
