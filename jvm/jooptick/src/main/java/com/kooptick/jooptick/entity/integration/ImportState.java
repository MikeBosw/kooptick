package com.kooptick.jooptick.entity.integration;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.ImportBlobHostfully;
import java.util.Optional;

public record ImportState(
    ImportRequestId requestId,
    int version,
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

  public static ImportState blank(ImportRequestId requestId, Vendor vendor) {
    return new ImportState(
        requestId,
        0,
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
        version + 1,
        vendor,
        status,
        ImmutableList.<String>builder().addAll(failures).add(failure).build(),
        successness,
        blobFromHostfully);
  }

  public ImportState withStatus(ImportSuccess successness, ImportStatus status) {
    return new ImportState(
        requestId, version + 1, vendor, status, failures, successness, blobFromHostfully);
  }

  public ImportState withBlobFromHostfully(ImportBlobHostfully blobFromHostfully) {
    return new ImportState(
        requestId,
        version + 1,
        vendor,
        status,
        failures,
        successness,
        Optional.of(blobFromHostfully));
  }
}
