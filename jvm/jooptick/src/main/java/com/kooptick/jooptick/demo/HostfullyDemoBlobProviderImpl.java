package com.kooptick.jooptick.demo;

import com.kooptick.jooptick.entity.hostfully.HostfullyImpBlob;
import com.kooptick.jooptick.hostfully.HostfullyDemoBlobProvider;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.time.WallClock;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class HostfullyDemoBlobProviderImpl implements HostfullyDemoBlobProvider {
  private final Ktdb ktdb;
  private final HostfullyBlobPruner pruner;
  private final WallClock clock;
  private final HostfullyBlobAnonymizer anonymizer;
  private final AtomicReference<HostfullyImpBlob> blob = new AtomicReference<>();

  @Inject
  HostfullyDemoBlobProviderImpl(
      Ktdb ktdb, HostfullyBlobPruner pruner, WallClock clock, HostfullyBlobAnonymizer anonymizer) {
    this.ktdb = ktdb;
    this.pruner = pruner;
    this.clock = clock;
    this.anonymizer = anonymizer;
  }

  @Override
  public HostfullyImpBlob getBlob() {
    return blob.updateAndGet(b -> b == null ? getBlobImpl() : b);
  }

  private HostfullyImpBlob getBlobImpl() {
    final var kooptian = ktdb.findKooptian("info@booknola.com").orElseThrow();
    final var blob = ktdb.of(kooptian).getHostfullyBlobLatest().orElseThrow();
    final var pruned = pruner.prune(blob, HostfullyBlobPruner.Constraints.modest(clock));
    return anonymizer.anonymize(pruned);
  }
}
