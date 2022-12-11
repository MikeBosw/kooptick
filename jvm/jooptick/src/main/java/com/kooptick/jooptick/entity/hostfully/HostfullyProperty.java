package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.ImmutableList;
import com.google.gson.JsonObject;
import com.kooptick.jooptick.entity.HasId;
import com.kooptick.jooptick.entity.TimeZoneResult;
import com.loopathena.scaffold.common.json.ImmutableJsonElement;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import com.loopathena.scaffold.common.json.Json;
import java.util.Optional;
import java.util.UUID;

public record HostfullyProperty(
    HostfullyPropertyId id,
    Optional<ImmutableJsonObject> blob,
    Optional<HostfullyOwnerOrNobody> owner,
    HostfullyLeadsResult leads,
    HostfullyOrdersResult orders,
    Optional<TimeZoneResult> timeZone)
    implements HasId<HostfullyPropertyId> {

  public HostfullyProperty {
    checkArgument(blob.isEmpty() || blob.get().containsKey("name"));
  }

  public HostfullyProperty(HostfullyPropertyId id) {
    this(
        id,
        Optional.empty(),
        Optional.empty(),
        HostfullyResult.Unfetched.INSTANCE,
        HostfullyResult.Unfetched.INSTANCE,
        Optional.empty());
  }

  public HostfullyProperty withBlob(ImmutableJsonObject blob) {
    checkArgument(UUID.fromString(blob.get("uid").getAsString()).equals(id.value()));
    return new HostfullyProperty(id, Optional.of(blob), owner, leads, orders, timeZone);
  }

  public HostfullyProperty withBlob(JsonObject blob) {
    return withBlob(Json.toImmutable(blob));
  }

  public HostfullyProperty withLeads(ImmutableList<HostfullyLead> leads) {
    return new HostfullyProperty(id, blob, owner, new HostfullyLeads(leads), orders, timeZone);
  }

  public HostfullyProperty withLeadsError() {
    return new HostfullyProperty(
        id, blob, owner, HostfullyResult.Unavailable.INSTANCE, orders, timeZone);
  }

  public HostfullyProperty withOrders(ImmutableList<HostfullyOrder> orders) {
    return new HostfullyProperty(id, blob, owner, leads, new HostfullyOrders(orders), timeZone);
  }

  public HostfullyProperty withOrdersError() {
    return new HostfullyProperty(
        id, blob, owner, leads, HostfullyResult.Unavailable.INSTANCE, timeZone);
  }

  public HostfullyProperty withOwner(HostfullyOwnerOrNobody owner) {
    return new HostfullyProperty(id, blob, Optional.of(owner), leads, orders, timeZone);
  }

  public HostfullyProperty withTimeZone(TimeZoneResult timeZone) {
    return new HostfullyProperty(id, blob, owner, leads, orders, Optional.of(timeZone));
  }

  @Override
  public String toString() {
    return "property %s (%s)"
        .formatted(
            id.value(),
            blob.map(
                o ->
                    o.isObject() && o.getAsJsonObject().has("address1")
                        ? o.getAsJsonObject().get("address1")
                        : "address unknown"));
  }

  public boolean isActive() {
    return this.blob()
        .map(
            b -> {
              if (!b.containsKey("isActive")) {
                return true;
              }
              ImmutableJsonElement isActiveObj = b.get("isActive");
              if (isActiveObj.isJsonNull()) {
                return true;
              }
              if (!isActiveObj.isPrimitive()) {
                return true;
              }
              boolean isActive;
              try {
                isActive = isActiveObj.getAsBoolean();
              } catch (RuntimeException e) {
                isActive = true;
              }
              return isActive;
            })
        .orElse(false);
  }
}
