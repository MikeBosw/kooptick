package com.kooptick.jooptick.scheduler.entity;

import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import java.time.Instant;

public record ImportRequest(
    Instant created, Kooptian user, Vendor vendor, ImportCredentials credentials) {}
