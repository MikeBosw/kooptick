package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.gson.JsonObject;
import com.worthworth.scaffold.common.json.ImmutableJsonObject;
import com.worthworth.scaffold.common.json.Json;
import java.util.Optional;

public record HostfullyOrder(
    Optional<HostfullyOrderId> id, HostfullyLeadId leadId, ImmutableJsonObject blob) {

  public HostfullyOrder {
    checkArgument(id.equals(getUid(blob.getAsJsonObject())));
    checkArgument(leadId.value().equals(blob.get("leadUid").getAsString()));
  }

  public HostfullyOrder(JsonObject blob) {
    this(getUid(blob), getLeadUid(blob), Json.toImmutable(blob));
  }

  private static HostfullyLeadId getLeadUid(JsonObject blob) {
    return new HostfullyLeadId(blob.get("leadUid").getAsString());
  }

  private static Optional<HostfullyOrderId> getUid(JsonObject blob) {
    // before November 2019, they didn't have UIDs for orders
    return Optional.ofNullable(blob.get("uid"))
        .flatMap(
            uid ->
                uid.isJsonNull()
                    ? Optional.empty()
                    : Optional.of(new HostfullyOrderId(uid.getAsString())));
  }
}
