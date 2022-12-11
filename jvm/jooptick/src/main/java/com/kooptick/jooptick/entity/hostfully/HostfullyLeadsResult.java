package com.kooptick.jooptick.entity.hostfully;

import com.google.common.collect.ImmutableList;

public sealed interface HostfullyLeadsResult extends HostfullyResult
    permits HostfullyLeads, HostfullyResult.Unfetched, HostfullyResult.Unavailable {
  default ImmutableList<HostfullyLead> orElseNoLeads() {
    if (this instanceof HostfullyLeads leads) {
      return leads.leads();
    } else {
      return ImmutableList.of();
    }
  }
}
