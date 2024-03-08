package com.kooptick.jooptick.hostfully;

import com.kooptick.jooptick.entity.hostfully.HostfullyImpBlob;

public interface HostfullyDemoBlobProvider {
  default String demoUsername() {
    return "demo@kooptick.com";
  }

  /**
   * Produces faked, truncated Hostfully data for the demo user. Data returned by this method is
   * invariable over the lifetime of the process. The process in question is normally one of our
   * short-lived JooptickImp instances that run serverless-style in GCR, so in practice data will
   * vary from one run to the next. However, due to the nature of the algorithm used to generate
   * fake data, key identifiers such as email addresses, human names, and UUIDs will tend to remain
   * consistent from one run to the next.
   *
   * <p>Fake data is produced by running real data through a deterministic transformer that first
   * truncates and then anonymizes. As such, it is possible to reproduce exactly the same fake data
   * multiple times given the same real data as input, which is convenient for testing purposes.
   */
  HostfullyImpBlob getBlob();
}
