package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.gson.JsonObject;
import com.kooptick.jooptick.entity.HasId;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import com.loopathena.scaffold.common.json.Json;
import java.util.Optional;
import java.util.UUID;

public record HostfullyLead(HostfullyLeadId id, Optional<String> status, ImmutableJsonObject blob)
    implements HasId<HostfullyLeadId> {

  public HostfullyLead {
    checkArgument(id.value().equals(UUID.fromString(blob.get("uid").getAsString())));
  }

  public HostfullyLead(JsonObject blob) {
    this(
        new HostfullyLeadId(blob.get("uid").getAsString()),
        Json.from(blob).getString("status"),
        Json.toImmutable(blob));
  }

  public static boolean isValid(JsonObject blob) {
    return blob.has("uid")
        && blob.get("uid").isJsonPrimitive()
        && blob.has("status")
        && blob.get("status").isJsonPrimitive();
  }
}
