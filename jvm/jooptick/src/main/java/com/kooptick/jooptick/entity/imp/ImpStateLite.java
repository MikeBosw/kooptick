package com.kooptick.jooptick.entity.imp;

import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullySummary;
import java.time.Instant;
import java.util.Optional;

public record ImpStateLite(
    ImpSpecId requestId,
    Long version,
    Vendor vendor,
    String vendorKey,
    ImpStatus status,
    ImpSuccess successness,
    HostfullySummary hostfullySummary,
    Optional<Instant> lastVendorFetch,
    Optional<Instant> lastImpTermination,
    Instant lastUpdate) {
  public static ImpStateLite from(ImpState impState) {
    return new ImpStateLite(
        impState.requestId(),
        impState.version(),
        impState.vendor(),
        impState.vendorKey(),
        impState.status(),
        impState.successness(),
        impState.hostfullySummary(),
        impState.lastVendorFetch(),
        impState.lastImpTermination(),
        impState.lastUpdate());
  }
}
