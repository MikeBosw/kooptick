package com.kooptick.jooptick.demo;

import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.hostfully.HostfullyImpBlob;
import com.kooptick.jooptick.hostfully.HostfullyDemoBlobProvider;
import com.kooptick.jooptick.ktdb.Ktdb;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class HostfullyDemoBlobProviderImpl implements HostfullyDemoBlobProvider {
  private final Ktdb ktdb;

  @Inject
  HostfullyDemoBlobProviderImpl(Ktdb ktdb) {
    this.ktdb = ktdb;
  }

  @Override
  public HostfullyImpBlob getBlob() {
    Kooptian demoAccount = ktdb.findKooptian(demoUsername()).orElseThrow();
    throw new UnsupportedOperationException(STR."TODO: load blob for \{demoAccount}");
  }
}
