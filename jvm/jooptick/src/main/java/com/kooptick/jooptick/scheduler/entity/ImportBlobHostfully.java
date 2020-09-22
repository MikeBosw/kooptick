package com.kooptick.jooptick.scheduler.entity;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.hostfully.HostfullyAgency;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;
import java.util.Optional;

public record ImportBlobHostfully(
    Optional<HostfullyAgency> agency, Optional<ImmutableList<HostfullyProperty>> properties) {}
