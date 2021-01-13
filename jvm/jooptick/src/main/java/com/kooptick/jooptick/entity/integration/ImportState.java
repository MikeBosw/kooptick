package com.kooptick.jooptick.entity.integration;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyImportBlob;
import com.kooptick.jooptick.entity.hostfully.HostfullySummary;
import java.util.Optional;

public record ImportState(
    ImportRequestId requestId,
    Long version,
    Vendor vendor,
    String vendorKey,
    ImportStatus status,
    ImmutableList<String> failures,
    ImportSuccess successness,
    Optional<HostfullyImportBlob> blobFromHostfully,
    HostfullySummary hostfullySummary) {

  private static final ImmutableList<String> NO_FAILURES = ImmutableList.of();

  public ImportState {
    checkArgument(blobFromHostfully.isEmpty() || vendor == Vendor.HOSTFULLY);
    checkArgument(status == ImportStatus.TERMINATED || successness != ImportSuccess.SUCCESS);
  }

  public ImportState(
      ImportRequestId requestId,
      Long version,
      Vendor vendor,
      String vendorKey,
      ImportStatus status,
      ImmutableList<String> failures,
      ImportSuccess successness,
      Optional<HostfullyImportBlob> blobFromHostfully) {
    this(
        requestId,
        version,
        vendor,
        vendorKey,
        status,
        failures,
        successness,
        blobFromHostfully,
        new HostfullySummary(blobFromHostfully));
  }

  public static ImportState blank(ImportRequestId requestId, Vendor vendor, String vendorKey) {
    return new ImportState(
        requestId,
        0L,
        vendor,
        vendorKey,
        ImportStatus.NOT_YET_STARTED,
        NO_FAILURES,
        ImportSuccess.NON_SUCCESS,
        noHostfullyBlob());
  }

  private static Optional<HostfullyImportBlob> noHostfullyBlob() {
    return Optional.empty();
  }

  public ImportState withFailure(String failure) {
    return new ImportState(
        requestId,
        version + 1,
        vendor,
        vendorKey,
        status,
        ImmutableList.<String>builder().addAll(failures).add(failure).build(),
        successness,
        blobFromHostfully);
  }

  public ImportState withStatus(ImportSuccess successness, ImportStatus status) {
    return new ImportState(
        requestId,
        version + 1,
        vendor,
        vendorKey,
        status,
        failures,
        successness,
        blobFromHostfully);
  }

  public ImportState withBlobFromHostfully(HostfullyImportBlob blobFromHostfully) {
    return new ImportState(
        requestId,
        version + 1,
        vendor,
        vendorKey,
        status,
        failures,
        successness,
        Optional.of(blobFromHostfully));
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
        blobFromHostfully);
  }

  public ImportState withoutBlobFromHostfully() {
    return new ImportState(
        requestId, version, vendor, vendorKey, status, failures, successness, Optional.empty());
  }
}
