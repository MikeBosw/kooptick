package com.kooptick.jooptick.integration.entity;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.hostfully.entity.ImportBlobHostfully;
import java.util.Optional;

public record ImportState(
    ImportRequestId requestId,
    Vendor vendor,
    ImportStatus status,
    ImmutableList<String> failures,
    ImportSuccess successness,
    Optional<ImportBlobHostfully> blobFromHostfully) {

  private static final ImmutableList<String> NO_FAILURES = ImmutableList.of();

  public ImportState {
    checkArgument(blobFromHostfully.isEmpty() || vendor == Vendor.HOSTFULLY);
    checkArgument(status == ImportStatus.TERMINATED || successness != ImportSuccess.SUCCESS);
  }

  public ImportState(ImportRequestId requestId, Vendor vendor) {
    this(
        requestId,
        vendor,
        ImportStatus.NOT_YET_STARTED,
        NO_FAILURES,
        ImportSuccess.NON_SUCCESS,
        noHostfullyBlob());
  }

  private static Optional<ImportBlobHostfully> noHostfullyBlob() {
    return Optional.empty();
  }

  public ImportState withFailure(String failure) {
    return new ImportState(
        requestId,
        vendor,
        status,
        ImmutableList.<String>builder().addAll(failures).add(failure).build(),
        successness,
        blobFromHostfully);
  }

  public ImportState withStatus(ImportSuccess successness, ImportStatus status) {
    return new ImportState(requestId, vendor, status, failures, successness, blobFromHostfully);
  }

  public ImportState withBlobFromHostfully(ImportBlobHostfully blobFromHostfully) {
    return new ImportState(
        requestId, vendor, status, failures, successness, Optional.of(blobFromHostfully));
  }
}
