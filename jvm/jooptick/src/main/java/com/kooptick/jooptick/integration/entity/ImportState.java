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
    Optional<ImportBlobHostfully> blobFromHostfully) {
  public ImportState {
    checkArgument(blobFromHostfully.isEmpty() || vendor == Vendor.HOSTFULLY);
  }

  public ImportState(ImportRequestId requestId, Vendor vendor) {
    this(requestId, vendor, ImportStatus.NOT_YET_STARTED, ImmutableList.of(), Optional.empty());
  }

  public ImportState withFailure(String failure) {
    return new ImportState(
        requestId,
        vendor,
        status,
        ImmutableList.<String>builder().addAll(failures).add(failure).build(),
        blobFromHostfully);
  }

  public ImportState withStatus(ImportStatus status) {
    return new ImportState(requestId, vendor, status, failures, blobFromHostfully);
  }

  public ImportState withBlobFromHostfully(ImportBlobHostfully blobFromHostfully) {
    return new ImportState(requestId, vendor, status, failures, Optional.of(blobFromHostfully));
  }
}
