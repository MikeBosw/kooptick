package com.kooptick.jooptick.demo;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.hostfully.HostfullyImpBlob;
import com.kooptick.jooptick.hostfully.HostfullyDemoBlobProvider;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.time.WallClock;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

@Singleton
final class HostfullyDemoBlobProviderImpl implements HostfullyDemoBlobProvider {
  private static final FluentLogger logger = forEnclosingClass();

  @FlagInfo(name = "demo-src-kooptian", help = "kooptian whose anonymized data to use for the demo")
  private static final Flag<String> SRC_KOOPTIAN = Flagz.valueOf("info@booknola.com");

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
    String username = SRC_KOOPTIAN.get();
    logger.atInfo().log(STR."fetching Hostfully blob for \{username} (will anonymize)");
    final var kooptian = ktdb.findKooptian(username).orElseThrow();
    final var blob = ktdb.of(kooptian).getHostfullyBlobLatest().orElseThrow();
    logger.atInfo().log("pruning blob for demo");
    final var pruned = pruner.prune(blob, HostfullyBlobPruner.Constraints.modest(clock));
    logger.atInfo().log("anonymizing blob for demo");
    HostfullyImpBlob anonymized = anonymizer.anonymize(pruned);
    logger.atInfo().log("demo blob is ready");
    return anonymized;
  }
}
