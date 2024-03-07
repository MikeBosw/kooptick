package com.kooptick.jooptick.hostfully;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.hostfully.*;
import com.kooptick.jooptick.entity.imp.ImpTask;
import java.util.Optional;

public interface HostfullyClient {
  default WithCredentials withCredentials(ImpTask task) {
    return withCredentials(
        task.request().kooptian(), task.request().credentialsHostfully().orElseThrow());
  }

  WithCredentials withCredentials(Kooptian kooptian, HostfullyCredentials credentials);

  interface WithCredentials {
    HostfullyAgency getAgency() throws InterruptedException;

    ImmutableList<HostfullyPropertyId> getProperties(HostfullyAgency agency)
        throws InterruptedException;

    ImmutableList<HostfullyLead> getLeads(HostfullyProperty property) throws InterruptedException;

    ImmutableList<HostfullyOrder> getOrders(HostfullyProperty property) throws InterruptedException;

    Optional<HostfullyOwner> getOwner(HostfullyProperty property)
        throws WrongNumberOfOwnersException, InterruptedException;

    HostfullyProperty getPropertyWithBlob(HostfullyProperty property) throws InterruptedException;

    ImmutableSet<HostfullyOwner> getOwners(HostfullyAgency agency) throws InterruptedException;
  }
}
