package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.gson.JsonObject;
import com.worthworth.scaffold.common.json.ImmutableJsonObject;
import com.worthworth.scaffold.common.json.Json;
import java.util.Optional;

public record HostfullyOrder(
    Optional<HostfullyOrderId> id, HostfullyLeadId leadId, ImmutableJsonObject blob) {

  public HostfullyOrder {
    checkArgument(
        id.map(v -> v.value().equals(blob.get("uid").getAsString()))
            .orElse(blob.get("uid").isJsonNull()));
    checkArgument(leadId.value().equals(blob.get("leadUid").getAsString()));
  }

  public HostfullyOrder(JsonObject blob) {
    this(
        // before November 2019, they didn't have UIDs for orders
        Optional.ofNullable(
            blob.get("uid").isJsonNull()
                ? null
                : new HostfullyOrderId(blob.get("uid").getAsString())),
        new HostfullyLeadId(blob.get("leadUid").getAsString()),
        Json.toImmutable(blob));
  }
}
