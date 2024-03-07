package com.kooptick.jooptick.hostfully;

import com.kooptick.jooptick.entity.hostfully.HostfullyImpBlob;

public interface HostfullyDemoBlobProvider {
  default String demoUsername() {
    return "demo@kooptick.com";
  }

  HostfullyImpBlob getBlob();
}
