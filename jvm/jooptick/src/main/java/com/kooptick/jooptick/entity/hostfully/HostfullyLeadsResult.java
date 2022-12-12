package com.kooptick.jooptick.entity.hostfully;

import com.google.common.collect.ImmutableList;

public sealed interface HostfullyLeadsResult extends HostfullyResult
    permits HostfullyLeads,
        HostfullyResult.Sentinel,
        HostfullyResult.Unfetched,
        HostfullyResult.Unsuccessful {
  default ImmutableList<HostfullyLead> orElseNoLeads() {
    if (this instanceof HostfullyLeads leads) {
      return leads.leads();
    } else {
      return ImmutableList.of();
    }
  }
}
