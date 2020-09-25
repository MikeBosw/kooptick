package com.kooptick.jooptick.entity;

import java.time.ZoneId;
import java.util.Optional;

public record TimeZoneResult(Optional<ZoneId> value) {}
