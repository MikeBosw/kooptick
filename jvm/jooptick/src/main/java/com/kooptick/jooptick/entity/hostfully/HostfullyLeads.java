package com.kooptick.jooptick.entity.hostfully;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.HasId;

public record HostfullyLeads(ImmutableList<HostfullyLead> leads) implements HostfullyLeadsResult {
  public HostfullyLeads {
    leads = ImmutableList.sortedCopyOf(HasId::compare, leads);
  }
}
