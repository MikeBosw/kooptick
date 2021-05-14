package com.kooptick.jooptick.integration.endpoint.entity;

import com.kooptick.jooptick.entity.integration.ImportAttempt;
import java.time.Instant;

public record JooptickRequest(ImportAttempt.RequestId requestId, Instant timeout) {}
