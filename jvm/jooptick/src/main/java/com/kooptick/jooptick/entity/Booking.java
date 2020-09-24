package com.kooptick.jooptick.entity;

import java.time.Instant;
import java.util.UUID;

public record Booking(UUID id, Instant start, Instant end) {}
