package com.kooptick.jooptick.scheduler.entity;

import java.util.Optional;

public record ImportBlobHostfully(
    Optional<String> agencyUid, Optional<String> leads, Optional<String> orders) {}
