package com.kooptick.jooptick.demo;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.collect.ComparisonChain;
import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.hostfully.*;
import com.kooptick.jooptick.hostfully.HostfullyTime;
import com.loopathena.scaffold.common.time.WallClock;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Set;
import java.util.stream.Collectors;
import javax.inject.Singleton;
import org.jetbrains.annotations.NotNull;

@Singleton
public class HostfullyBlobPruner {
  public HostfullyImpBlob prune(HostfullyImpBlob blob, Constraints constraints) {
    checkArgument(blob.properties().isPresent(), "no properties");
    checkArgument(blob.owners().isPresent(), "no owners");
    final var properties =
        blob.properties().get().stream()
            .filter(p -> p.orders().isPresent() && !p.orders().orElseNoOrders().isEmpty())
            .filter(p -> p.leads().isPresent() && !p.leads().orElseNoLeads().isEmpty())
            .filter(p -> p.timeZone().isPresent() && p.timeZone().orElseThrow().value().isPresent())
            .filter(p -> p.owner().isPresent() && p.owner().get().owner().isPresent())
            .filter(HostfullyProperty::isActive)
            .sorted(
                (a, b) ->
                    ComparisonChain.start()
                        .compare(
                            a.orders().orElseNoOrders().size(), b.orders().orElseNoOrders().size())
                        .compare(a.leads().orElseNoLeads().size(), b.leads().orElseNoLeads().size())
                        .compare(a.id(), b.id())
                        .result())
            .limit(constraints.maxRealties())
            .map(p -> prune(constraints, p))
            .collect(toImmutableList());
    final var knownOwners =
        properties.stream()
            .map(p -> p.owner().orElseThrow().owner().orElseThrow().id())
            .collect(Collectors.toSet());
    final var owners =
        blob.owners().get().stream()
            .filter(o -> knownOwners.contains(o.id()))
            .collect(toImmutableSet());
    return blob.withProperties(properties).withOwners(owners);
  }

  @NotNull
  private static HostfullyProperty prune(Constraints constraints, HostfullyProperty p) {
    ImmutableList<HostfullyLead> leads = p.leads().orElseNoLeads();
    ImmutableList<HostfullyOrder> orders = p.orders().orElseNoOrders();
    ZoneId timeZone = p.timeZone().orElseThrow().value().orElseThrow();
    Set<HostfullyLeadId> leadIds =
        leads.stream()
            .filter(l -> isInRange(constraints, l, timeZone))
            .map(HostfullyLead::id)
            .collect(Collectors.toSet());
    orders.stream()
        .filter(o -> !leadIds.contains(o.leadId()))
        .forEach(o -> leadIds.remove(o.leadId()));
    ImmutableList<HostfullyLead> filteredLeads =
        leads.stream().filter(l -> leadIds.contains(l.id())).collect(toImmutableList());
    ImmutableList<HostfullyOrder> filteredOrders =
        orders.stream().filter(o -> leadIds.contains(o.leadId())).collect(toImmutableList());
    return p.withLeads(filteredLeads).withOrders(filteredOrders);
  }

  private static boolean isInRange(Constraints constraints, HostfullyLead lead, ZoneId timeZone) {
    final var checkInText = lead.blob().getAsJsonObject().get("checkInDate").getAsString();
    final var checkIn = HostfullyTime.parseChrono(timeZone, checkInText);
    return checkIn.isAfter(constraints.minCheckIn()) && checkIn.isBefore(constraints.maxCheckIn());
  }

  @RecordBuilder
  public record Constraints(
      int maxBookingsPerRealty, int maxRealties, Instant maxCheckIn, Instant minCheckIn) {
    public static Constraints modest(WallClock clock) {
      return ConstraintsBuilder.builder()
          .maxBookingsPerRealty(10)
          .maxRealties(10)
          .maxCheckIn(clock.rightNow().plus(Duration.ofDays(45)))
          .minCheckIn(clock.rightNow().minus(Duration.ofDays(31)))
          .build();
    }
  }
}
