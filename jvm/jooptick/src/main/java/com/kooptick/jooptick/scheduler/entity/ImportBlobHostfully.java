package com.kooptick.jooptick.scheduler.entity;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;
import java.util.Optional;

public record ImportBlobHostfully(
    Optional<String> agencyUid, Optional<ImmutableList<HostfullyProperty>> properties) {}
