package com.kooptick.jooptick.ktdb;

import com.google.gson.JsonObject;
import com.kooptick.jooptick.entity.Booking;
import com.kooptick.jooptick.entity.Realty;
import com.kooptick.jooptick.entity.hostfully.HostfullyLead;
import com.kooptick.jooptick.entity.hostfully.HostfullyOrder;
import com.kooptick.jooptick.entity.hostfully.HostfullyPropertyId;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import com.loopathena.scaffold.common.json.Json;
import java.util.Optional;

final class FromDb {
  record BookingHostfully(Booking booking, HostfullyLead lead, Optional<HostfullyOrder> order) {}

  record RealtyHostfully(Realty realty, HostfullyPropertyId hostfullyId, ImmutableJsonObject blob) {
    public RealtyHostfully(Realty realty, HostfullyPropertyId hostfullyId, JsonObject blob) {
      this(realty, hostfullyId, Json.toImmutable(blob));
    }
  }
}
