package com.kooptick.jooptick.tool;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.hostfully.HostfullyLeadAndOrder;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.AppEnvFlagz;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.logging.Logging;
import java.util.Optional;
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
    Ktdb.DbOfKooptian ktdb = this.ktdb.of(this.ktdb.findKooptian("hadius@gmail.com").orElseThrow());
    ImmutableList<HostfullyLeadAndOrder> results =
        ktdb.getDebugBookingsByRealty(UUID.fromString("c5d6f298-82c5-4b73-a731-9c415d26945a"));
    Optional<HostfullyLeadAndOrder> leadAndOrder =
        results.stream()
            .filter(
                l ->
                    l.lead()
                        .id()
                        .value()
                        .equals(UUID.fromString("743a7b78-946f-4b86-9086-96ac82ca9b23")))
            .findAny();
    System.out.println(leadAndOrder);
  }
}
