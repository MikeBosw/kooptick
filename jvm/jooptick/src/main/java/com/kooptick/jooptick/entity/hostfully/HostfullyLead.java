package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.gson.JsonObject;
import com.worthworth.scaffold.common.json.ImmutableJsonObject;
import com.worthworth.scaffold.common.json.Json;
import java.util.Optional;

public record HostfullyLead(HostfullyLeadId id, Optional<String> status, ImmutableJsonObject blob) {

  public HostfullyLead {
    checkArgument(id.value().equals(blob.get("uid").getAsString()));
  }

  public HostfullyLead(JsonObject blob) {
    this(
        new HostfullyLeadId(blob.get("uid").getAsString()),
        Json.from(blob).getString("status"),
        Json.toImmutable(blob));
  }

  @Deprecated
  public HostfullyLead(HostfullyLeadId id, JsonObject blob) {
    this(id, Json.from(blob).getString("status"), Json.toImmutable(blob));
  }
}
