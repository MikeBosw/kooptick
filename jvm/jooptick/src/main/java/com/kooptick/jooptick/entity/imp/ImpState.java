package com.kooptick.jooptick.entity.imp;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.annotations.VisibleForTesting;
import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyImpBlob;
import com.kooptick.jooptick.entity.hostfully.HostfullySummary;
import com.loopathena.scaffold.common.Env;
import java.time.Instant;
import java.util.Optional;

public record ImpState(
    ImpSpecId requestId,
    Long version,
    Vendor vendor,
    String vendorKey,
    ImpStatus status,
    ImpHistory history,
    ImpSuccess successness,
    Optional<HostfullyImpBlob> blobFromHostfully,
    HostfullySummary hostfullySummary,
    Optional<Instant> lastVendorFetch,
    Optional<Instant> lastImpTermination,
    Instant lastUpdate) {

  private static final ImpHistory NO_FAILURES = new ImpHistory(ImmutableList.of());

  public ImpState {
    checkArgument(blobFromHostfully.isEmpty() || vendor == Vendor.HOSTFULLY);
    checkArgument(status == ImpStatus.TERMINATED || successness != ImpSuccess.SUCCESS);
  }

  public ImpState(
      ImpSpecId requestId,
      Long version,
      Vendor vendor,
      String vendorKey,
      ImpStatus status,
      ImpHistory history,
      ImpSuccess successness,
      Optional<HostfullyImpBlob> blobFromHostfully,
      Optional<Instant> lastVendorFetch,
      Optional<Instant> lastImpAttempt,
      Instant lastUpdate) {
    this(
        requestId,
        version,
        vendor,
        vendorKey,
        status,
        history,
        successness,
        blobFromHostfully,
        new HostfullySummary(blobFromHostfully),
        lastVendorFetch,
        lastImpAttempt,
        lastUpdate);
  }

  public static ImpState blank(ImpSpecId requestId, Vendor vendor, String vendorKey, Instant now) {
    return new ImpState(
        requestId,
        0L,
        vendor,
        vendorKey,
        ImpStatus.NOT_YET_STARTED,
        NO_FAILURES,
        ImpSuccess.NON_SUCCESS,
        noHostfullyBlob(),
        Optional.empty(),
        Optional.empty(),
        now);
  }

  private static Optional<HostfullyImpBlob> noHostfullyBlob() {
    return Optional.empty();
  }

  /** Multiple failures are permitted before the import is considered terminated. */
  public ImpState withFailure(String failure) {
    return new ImpState(
        requestId,
        version + 1,
        vendor,
        vendorKey,
        status,
        history.withFailure(failure),
        successness,
        blobFromHostfully,
        lastVendorFetch,
        lastImpTermination,
        lastUpdate);
  }

  public ImpState withTerminalFailure(String failure, Instant termination) {
    return new ImpState(
        requestId,
        version + 1,
        vendor,
        vendorKey,
        ImpStatus.TERMINATED,
        history.withFailure(failure),
        ImpSuccess.NON_SUCCESS,
        blobFromHostfully,
        lastVendorFetch,
        Optional.of(termination),
        lastUpdate);
  }

  public ImpState withStatus(ImpSuccess successness, ImpStatus status) {
    return new ImpState(
        requestId,
        version + 1,
        vendor,
        vendorKey,
        status,
        history,
        successness,
        blobFromHostfully,
        lastVendorFetch,
        lastImpTermination,
        lastUpdate);
  }

  public ImpState withBlobFromHostfully(HostfullyImpBlob blobFromHostfully) {
    return new ImpState(
        requestId,
        version + 1,
        vendor,
        vendorKey,
        status,
        history,
        successness,
        Optional.of(blobFromHostfully),
        lastVendorFetch,
        lastImpTermination,
        lastUpdate);
  }

  /**
   * Returns the same thing as {@link #blank}, but with version incremented instead of 0 and with
   * the blob from Hostfully preserved.
   */
  public ImpState withRerunReadiness() {
    return new ImpState(
        requestId,
        version + 1,
        vendor,
        vendorKey,
        ImpStatus.NOT_YET_STARTED,
        NO_FAILURES,
        ImpSuccess.NON_SUCCESS,
        blobFromHostfully,
        lastVendorFetch,
        lastImpTermination,
        lastUpdate);
  }

  public ImpState withoutBlobFromHostfully() {
    return new ImpState(
        requestId,
        version,
        vendor,
        vendorKey,
        status,
        history,
        successness,
        Optional.empty(),
        lastVendorFetch,
        lastImpTermination,
        lastUpdate);
  }

  public ImpState withoutFailures() {
    return new ImpState(
        requestId,
        version,
        vendor,
        vendorKey,
        status,
        new ImpHistory(),
        successness,
        blobFromHostfully,
        lastVendorFetch,
        lastImpTermination,
        lastUpdate);
  }

  @VisibleForTesting
  public ImpState setVersionAndLastUpdateForTest(Env env, long version, Instant when) {
    checkArgument(env == Env.TEST);
    return new ImpState(
        requestId,
        version,
        vendor,
        vendorKey,
        status,
        history,
        successness,
        blobFromHostfully,
        lastVendorFetch,
        lastImpTermination,
        when);
  }

  public ImpStateLite lite() {
    return ImpStateLite.from(this);
  }
}
