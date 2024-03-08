package com.kooptick.jooptick.hostfully;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.TimeZoneResult;
import com.kooptick.jooptick.entity.hostfully.*;
import com.kooptick.jooptick.geo.TimeZones;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * For the demo user, imports are based off of a fake Hostfully blob. The fake blob is a pruned and
 * anonymized version of info@booknola.com's real Hostfully blob. Artificial delays are introduced
 * aiming to hit the sweet spot between an instantaneous import too fast for an audience to see and
 * a long import too slow for the audience to endure.
 */
@Singleton
final class HostfullyClientDemoInterceptor implements HostfullyClient {
  private final HostfullyClient real;
  private final HostfullyDemoBlobProvider demo;

  @Inject
  HostfullyClientDemoInterceptor(HostfullyClientImpl real, HostfullyDemoBlobProvider demo) {
    this.real = real;
    this.demo = demo;
  }

  @Override
  public WithCredentials withCredentials(Kooptian kooptian, HostfullyCredentials credentials) {
    if (!demo.demoUsername().equals(kooptian.username())) {
      return real.withCredentials(kooptian, credentials);
    }
    return new WithCredentialsImpl();
  }

  final class WithCredentialsImpl implements WithCredentials {
    @Override
    public HostfullyAgency getAgency() {
      return demo.getBlob().agency().orElseThrow();
    }

    @Override
    public ImmutableList<HostfullyPropertyId> getProperties(HostfullyAgency agency)
        throws InterruptedException {
      Thread.sleep(500);
      return demo.getBlob().properties().orElseThrow().stream()
          .map(HostfullyProperty::id)
          .collect(toImmutableList());
    }

    @Override
    public ImmutableList<HostfullyLead> getLeads(HostfullyProperty property)
        throws InterruptedException {
      Thread.sleep(500);
      return demo.getBlob().properties().orElseThrow().stream()
          .filter(p -> p.id().equals(property.id()))
          .findFirst()
          .orElseThrow()
          .leads()
          .orElseNoLeads();
    }

    @Override
    public ImmutableList<HostfullyOrder> getOrders(HostfullyProperty property)
        throws InterruptedException {
      Thread.sleep(500);
      return demo.getBlob().properties().orElseThrow().stream()
          .filter(p -> p.id().equals(property.id()))
          .findFirst()
          .orElseThrow()
          .orders()
          .orElseNoOrders();
    }

    @Override
    public Optional<HostfullyOwner> getOwner(HostfullyProperty property)
        throws InterruptedException {
      Thread.sleep(500);
      return demo.getBlob().properties().orElseThrow().stream()
          .filter(p -> p.id().equals(property.id()))
          .findFirst()
          .orElseThrow()
          .owner()
          .orElseThrow()
          .owner();
    }

    @Override
    public HostfullyProperty getPropertyWithBlob(HostfullyProperty property)
        throws InterruptedException {
      Thread.sleep(500);
      return demo.getBlob().properties().orElseThrow().stream()
          .filter(p -> p.id().equals(property.id()))
          .findFirst()
          .map(
              p ->
                  HostfullyProperty.create(p.id())
                      .withBlob(p.blob().orElseThrow())
                      .withTimeZone(new TimeZoneResult(Optional.of(TimeZones.HOME))))
          .orElseThrow();
    }

    @Override
    public ImmutableSet<HostfullyOwner> getOwners(HostfullyAgency agency)
        throws InterruptedException {
      Thread.sleep(500);
      return demo.getBlob().owners().orElseThrow();
    }
  }
}
