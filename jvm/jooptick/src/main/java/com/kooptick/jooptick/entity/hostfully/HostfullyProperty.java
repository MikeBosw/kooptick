package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.ImmutableList;
import com.google.gson.JsonObject;
import com.kooptick.jooptick.entity.HasId;
import com.kooptick.jooptick.entity.TimeZoneResult;
import com.worthworth.scaffold.common.json.ImmutableJsonElement;
import com.worthworth.scaffold.common.json.ImmutableJsonObject;
import com.worthworth.scaffold.common.json.Json;
import java.util.Optional;
import java.util.UUID;

public record HostfullyProperty(
    HostfullyPropertyId id,
    Optional<ImmutableJsonObject> blob,
    Optional<HostfullyOwnerOrNobody> owner,
    Optional<ImmutableList<HostfullyLead>> leads,
    Optional<ImmutableList<HostfullyOrder>> orders,
    Optional<TimeZoneResult> timeZone)
    implements HasId<HostfullyPropertyId> {

  public HostfullyProperty {
    checkArgument(blob.isEmpty() || blob.get().containsKey("name"));
    this.leads = leads.map(l -> ImmutableList.sortedCopyOf(HasId::compare, l));
    this.orders = orders.map(o -> ImmutableList.sortedCopyOf(HasId::compare, o));
  }

  public HostfullyProperty(HostfullyPropertyId id) {
    this(
        id,
        Optional.empty(),
        Optional.empty(),
        Optional.empty(),
        Optional.empty(),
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
    return new HostfullyProperty(id, blob, owner, Optional.of(leads), orders, timeZone);
  }

  public HostfullyProperty withOrders(ImmutableList<HostfullyOrder> orders) {
    return new HostfullyProperty(id, blob, owner, leads, Optional.of(orders), timeZone);
  }

  public HostfullyProperty withOwner(HostfullyOwnerOrNobody owner) {
    return new HostfullyProperty(id, blob, Optional.of(owner), leads, orders, timeZone);
  }

  public HostfullyProperty withTimeZone(TimeZoneResult timeZone) {
    return new HostfullyProperty(id, blob, owner, leads, orders, Optional.of(timeZone));
  }

  @Override
  public String toString() {
    return "%s[%s]".formatted(getClass().getSimpleName(), id.value());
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
