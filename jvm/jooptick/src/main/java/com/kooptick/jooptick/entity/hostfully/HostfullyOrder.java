package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.gson.JsonObject;
import com.kooptick.jooptick.entity.HasId;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import com.loopathena.scaffold.common.json.Json;
import java.util.Optional;
import java.util.UUID;

public record HostfullyOrder(
    Optional<HostfullyOrderId> orderId, HostfullyLeadId leadId, ImmutableJsonObject blob)
    implements HasId<HostfullyLeadId> {

  public HostfullyOrder {
    checkArgument(orderId.equals(getUid(blob.getAsJsonObject())));
    checkArgument(leadId.value().equals(UUID.fromString(blob.get("leadUid").getAsString())));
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

  public static boolean isValid(JsonObject blob) {
    return blob.has("leadUid") && blob.get("leadUid").isJsonPrimitive();
  }

  @Override
  public HostfullyLeadId id() {
    return leadId;
  }
}
