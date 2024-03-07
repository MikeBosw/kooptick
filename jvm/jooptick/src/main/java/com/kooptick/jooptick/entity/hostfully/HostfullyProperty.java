package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.annotations.VisibleForTesting;
import com.google.common.collect.ImmutableList;
import com.google.gson.JsonObject;
import com.kooptick.jooptick.entity.HasId;
import com.kooptick.jooptick.entity.TimeZoneResult;
import com.kooptick.jooptick.entity.hostfully.HostfullyResult.Unfetched;
import com.kooptick.jooptick.entity.hostfully.HostfullyResult.Unsuccessful;
import com.loopathena.scaffold.common.json.ImmutableJsonElement;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import com.loopathena.scaffold.common.json.Json;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import javax.annotation.Nullable;
import org.jetbrains.annotations.NotNull;

/**
 * This class is a mess because I tried to use sealed types for leads and for orders to indicate the
 * difference between [not having tried to fetch] and [the fetch having failed]. Gson has no way of
 * handling sealed types. Let's avoid sealed types for JSON-serialized records going forwards.
 */
public final class HostfullyProperty implements HasId<HostfullyPropertyId> {
  private final HostfullyPropertyId id;
  private final Optional<ImmutableJsonObject> blob;
  private final Optional<HostfullyOwnerOrNobody> owner;
  // JSON-friendly field, converted to something more usable by its getter
  private final Optional<ImmutableList<HostfullyLead>> leads;
  // JSON-friendly field, converted to something more usable by its getter
  private final Optional<ImmutableList<HostfullyOrder>> orders;
  private final Optional<TimeZoneResult> timeZone;
  @Nullable private final AbsentMeansError absentMeansError;

  HostfullyProperty(
      HostfullyPropertyId id,
      Optional<ImmutableJsonObject> blob,
      Optional<HostfullyOwnerOrNobody> owner,
      Optional<ImmutableList<HostfullyLead>> leads,
      Optional<ImmutableList<HostfullyOrder>> orders,
      Optional<TimeZoneResult> timeZone,
      @Nullable AbsentMeansError absentMeansError) {
    checkArgument(blob.isEmpty() || blob.get().containsKey("name"));
    this.id = id;
    this.blob = blob;
    this.owner = owner;
    this.leads = leads;
    this.orders = orders;
    this.timeZone = timeZone;
    this.absentMeansError = absentMeansError;
  }

  @VisibleForTesting
  public static HostfullyProperty createForTest(
      HostfullyPropertyId id,
      Optional<ImmutableJsonObject> blob,
      Optional<HostfullyOwnerOrNobody> owner,
      HostfullyLeadsResult leadsResult,
      HostfullyOrdersResult ordersResult,
      Optional<TimeZoneResult> timeZone) {
    var property =
        new HostfullyProperty(id, blob, owner, Optional.empty(), Optional.empty(), timeZone, null);
    if (leadsResult instanceof HostfullyLeads leads) {
      property = property.withLeads(leads.leads());
    } else if (leadsResult instanceof Unsuccessful) {
      property = property.withLeadsError();
    } else {
      // leads are unfetched
    }
    if (ordersResult instanceof HostfullyOrders orders) {
      property = property.withOrders(orders.orders());
    } else if (ordersResult instanceof Unsuccessful) {
      property = property.withOrdersError();
    } else {
      // orders are unfetched
    }
    return property;
  }

  public static HostfullyProperty create(HostfullyPropertyId id) {
    return new HostfullyProperty(
        id,
        Optional.empty(),
        Optional.empty(),
        Optional.empty(),
        Optional.empty(),
        Optional.empty(),
        null);
  }

  public HostfullyLeadsResult leads() {
    return leads.<HostfullyLeadsResult>map(HostfullyLeads::new).orElse(inCaseOfAbsence().leads());
  }

  public HostfullyOrdersResult orders() {
    return orders
        .<HostfullyOrdersResult>map(HostfullyOrders::new)
        .orElse(inCaseOfAbsence().orders());
  }

  @NotNull
  private AbsentMeansError inCaseOfAbsence() {
    return Optional.ofNullable(this.absentMeansError).orElse(new AbsentMeansError());
  }

  public HostfullyProperty withBlob(ImmutableJsonObject blob) {
    checkArgument(UUID.fromString(blob.get("uid").getAsString()).equals(id.value()));
    return new HostfullyProperty(
        id, Optional.of(blob), owner, leads, orders, timeZone, absentMeansError);
  }

  public HostfullyProperty withBlob(JsonObject blob) {
    return withBlob(Json.toImmutable(blob));
  }

  public HostfullyProperty withLeads(ImmutableList<HostfullyLead> leads) {
    return new HostfullyProperty(
        id,
        blob,
        owner,
        Optional.of(leads),
        orders,
        timeZone,
        inCaseOfAbsence().leads(Absence.IS_VALID));
  }

  public HostfullyProperty withLeadsError() {
    return new HostfullyProperty(
        id,
        blob,
        owner,
        Optional.empty(),
        orders,
        timeZone,
        inCaseOfAbsence().leads(Absence.IS_ERROR));
  }

  public HostfullyProperty withOrders(ImmutableList<HostfullyOrder> orders) {
    return new HostfullyProperty(
        id,
        blob,
        owner,
        leads,
        Optional.of(orders),
        timeZone,
        inCaseOfAbsence().orders(Absence.IS_VALID));
  }

  public HostfullyProperty withOrdersError() {
    return new HostfullyProperty(
        id,
        blob,
        owner,
        leads,
        Optional.empty(),
        timeZone,
        inCaseOfAbsence().orders(Absence.IS_ERROR));
  }

  public HostfullyProperty withOwner(HostfullyOwnerOrNobody owner) {
    return new HostfullyProperty(
        id, blob, Optional.of(owner), leads, orders, timeZone, absentMeansError);
  }

  public HostfullyProperty withTimeZone(TimeZoneResult timeZone) {
    return new HostfullyProperty(
        id, blob, owner, leads, orders, Optional.of(timeZone), absentMeansError);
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

  @Override
  public HostfullyPropertyId id() {
    return id;
  }

  public Optional<ImmutableJsonObject> blob() {
    return blob;
  }

  public Optional<HostfullyOwnerOrNobody> owner() {
    return owner;
  }

  public Optional<TimeZoneResult> timeZone() {
    return timeZone;
  }

  @Override
  public int hashCode() {
    return Objects.hash(id, blob, owner, leads, orders, timeZone, absentMeansError);
  }

  @Override
  public boolean equals(Object obj) {
    if (obj == this) return true;
    if (obj == null || obj.getClass() != this.getClass()) return false;
    var that = (HostfullyProperty) obj;
    return Objects.equals(this.id, that.id)
        && Objects.equals(this.blob, that.blob)
        && Objects.equals(this.owner, that.owner)
        && Objects.equals(this.leads, that.leads)
        && Objects.equals(this.orders, that.orders)
        && Objects.equals(this.timeZone, that.timeZone)
        && Objects.equals(this.absentMeansError, that.absentMeansError);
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

  public enum Absence {
    IS_ERROR,
    IS_VALID,
  }

  public record AbsentMeansError(boolean absentLeadsMeansError, boolean absentOrdersMeansError) {
    public AbsentMeansError() {
      this(false, false);
    }

    public AbsentMeansError leads(Absence meaning) {
      return new AbsentMeansError(meaning == Absence.IS_ERROR, absentOrdersMeansError);
    }

    public AbsentMeansError orders(Absence meaning) {
      return new AbsentMeansError(absentLeadsMeansError, meaning == Absence.IS_ERROR);
    }

    public HostfullyResult.Sentinel leads() {
      return absentLeadsMeansError ? Unsuccessful.UNAVAILABLE : Unfetched.UNFETCHED;
    }

    public HostfullyResult.Sentinel orders() {
      return absentOrdersMeansError ? Unsuccessful.UNAVAILABLE : Unfetched.UNFETCHED;
    }
  }
}
