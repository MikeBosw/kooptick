package com.kooptick.jooptick.entity.integration;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyImportBlob;
import com.kooptick.jooptick.entity.hostfully.HostfullySummary;
import java.time.Instant;
import java.util.Optional;

public record ImportState(
    ImportSpecId requestId,
    Long version,
    Vendor vendor,
    String vendorKey,
    ImportStatus status,
    ImportHistory history,
    ImportSuccess successness,
    Optional<HostfullyImportBlob> blobFromHostfully,
    HostfullySummary hostfullySummary,
    Optional<Instant> lastVendorFetch,
    Optional<Instant> lastImportTermination,
    Instant lastUpdate) {

  private static final ImportHistory NO_FAILURES = new ImportHistory(ImmutableList.of());

  public ImportState {
    checkArgument(blobFromHostfully.isEmpty() || vendor == Vendor.HOSTFULLY);
    checkArgument(status == ImportStatus.TERMINATED || successness != ImportSuccess.SUCCESS);
  }

  public ImportState(
      ImportSpecId requestId,
      Long version,
      Vendor vendor,
      String vendorKey,
      ImportStatus status,
      ImportHistory history,
      ImportSuccess successness,
      Optional<HostfullyImportBlob> blobFromHostfully,
      Optional<Instant> lastVendorFetch,
      Optional<Instant> lastImportAttempt,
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
        lastImportAttempt,
        lastUpdate);
  }

  public static ImportState blank(
      ImportSpecId requestId, Vendor vendor, String vendorKey, Instant now) {
    return new ImportState(
        requestId,
        0L,
        vendor,
        vendorKey,
        ImportStatus.NOT_YET_STARTED,
        NO_FAILURES,
        ImportSuccess.NON_SUCCESS,
        noHostfullyBlob(),
        Optional.empty(),
        Optional.empty(),
        now);
  }

  private static Optional<HostfullyImportBlob> noHostfullyBlob() {
    return Optional.empty();
  }

  /** Multiple failures are permitted before the import is considered terminated. */
  public ImportState withFailure(String failure) {
    return new ImportState(
        requestId,
        version + 1,
        vendor,
        vendorKey,
        status,
        history.withFailure(failure),
        successness,
        blobFromHostfully,
        lastVendorFetch,
        lastImportTermination,
        lastUpdate);
  }

  public ImportState withTerminalFailure(String failure, Instant termination) {
    return new ImportState(
        requestId,
        version + 1,
        vendor,
        vendorKey,
        ImportStatus.TERMINATED,
        history.withFailure(failure),
        ImportSuccess.NON_SUCCESS,
        blobFromHostfully,
        lastVendorFetch,
        Optional.of(termination),
        lastUpdate);
  }

  public ImportState withStatus(ImportSuccess successness, ImportStatus status) {
    return new ImportState(
        requestId,
        version + 1,
        vendor,
        vendorKey,
        status,
        history,
        successness,
        blobFromHostfully,
        lastVendorFetch,
        lastImportTermination,
        lastUpdate);
  }

  public ImportState withBlobFromHostfully(HostfullyImportBlob blobFromHostfully) {
    return new ImportState(
        requestId,
        version + 1,
        vendor,
        vendorKey,
        status,
        history,
        successness,
        Optional.of(blobFromHostfully),
        lastVendorFetch,
        lastImportTermination,
        lastUpdate);
  }

  /**
   * Returns the same thing as {@link #blank}, but with version incremented instead of 0 and with
   * the blob from Hostfully preserved.
   */
  public ImportState withRerunReadiness() {
    return new ImportState(
        requestId,
        version + 1,
        vendor,
        vendorKey,
        ImportStatus.NOT_YET_STARTED,
        NO_FAILURES,
        ImportSuccess.NON_SUCCESS,
        blobFromHostfully,
        lastVendorFetch,
        lastImportTermination,
        lastUpdate);
  }

  public ImportState withoutBlobFromHostfully() {
    return new ImportState(
        requestId,
        version,
        vendor,
        vendorKey,
        status,
        history,
        successness,
        Optional.empty(),
        lastVendorFetch,
        lastImportTermination,
        lastUpdate);
  }

  public ImportState withoutFailures() {
    return new ImportState(
        requestId,
        version,
        vendor,
        vendorKey,
        status,
        new ImportHistory(),
        successness,
        blobFromHostfully,
        lastVendorFetch,
        lastImportTermination,
        lastUpdate);
  }
}
