package com.kooptick.jooptick.scheduler.entity;

import static com.google.common.base.Preconditions.checkArgument;

import com.kooptick.jooptick.entity.Vendor;
import java.util.Optional;

public record ImportState(
    ImportRequestId requestId,
    Vendor vendor,
    ImportStatus status,
    Optional<ImportBlobHostfully> blobFromHostfully) {
  public ImportState {
    checkArgument(blobFromHostfully.isEmpty() || vendor == Vendor.HOSTFULLY);
  }

  public ImportState(ImportRequestId requestId, Vendor vendor) {
    this(requestId, vendor, ImportStatus.NOT_YET_STARTED, Optional.empty());
  }
}
