package com.kooptick.jooptick.tool;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.kooptick.jooptick.entity.Booking;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Realty;
import com.kooptick.jooptick.entity.hostfully.HostfullyLeadAndOrder;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.AppEnvFlagz;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.logging.Logging;
import java.util.UUID;
import java.util.logging.Level;
import javax.inject.Inject;

final class BookingDebugTool {

  private final Ktdb ktdb;

  @Inject
  BookingDebugTool(Ktdb ktdb) {
    this.ktdb = ktdb;
  }

  public static void main(String[] args) {
    Logging.setFormat();
    Logging.setLevel(Level.FINE);
    Flags.initFlagz(args);
    Modules.injector(AppEnvFlagz.env(), App.CLI_TOOL).getInstance(BookingDebugTool.class).run();
  }

  private void run() {
    Kooptian kooptian = this.ktdb.findKooptian("info@booknola.com").orElseThrow();
    Ktdb.DbOfKooptian ktdb = this.ktdb.of(kooptian);
    UUID realtyId = UUID.fromString("ebff0fe7-818a-4e6a-b45c-05c4ae8a3473");
    ImmutableList<HostfullyLeadAndOrder> results = ktdb.getDebugBookingsByRealty(realtyId);
    UUID leadId = UUID.fromString("d488f19b-38c9-419e-99aa-7dc39e6fe91a");
    HostfullyLeadAndOrder leadAndOrder =
        results.stream().filter(l -> l.lead().id().value().equals(leadId)).findAny().orElseThrow();
    System.out.println(leadAndOrder);
    Realty realty =
        ktdb.getRealtiesHostfully().values().stream()
            .filter(r -> r.id().equals(realtyId))
            .findFirst()
            .orElseThrow();
    ImmutableMap<Booking, HostfullyLeadAndOrder> bookings = ktdb.getBookingsHostfully(realty);
    Booking booking =
        bookings.entrySet().stream()
            .filter(b -> b.getValue().lead().id().value().equals(leadId))
            .findFirst()
            .orElseThrow()
            .getKey();
    ktdb.upsertBookings(realty, ImmutableMap.of(leadAndOrder, booking));
  }
}
