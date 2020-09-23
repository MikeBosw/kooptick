package com.kooptick.jooptick.entity.hostfully;

import com.google.gson.JsonObject;
import java.util.Optional;

public record HostfullyOrder(
    Optional<HostfullyOrderId> id, HostfullyLeadId leadId, JsonObject blob) {
  public HostfullyOrder(JsonObject blob) {
    this(
        // before November 2019, they didn't have UIDs for orders
        Optional.ofNullable(
            blob.get("uid").isJsonNull()
                ? null
                : new HostfullyOrderId(blob.get("uid").getAsString())),
        new HostfullyLeadId(blob.get("leadUid").getAsString()),
        blob);
  }
}
