package com.kooptick.jooptick.imp.endpoint.entity;

import com.kooptick.jooptick.entity.imp.ImpAttempt;
import java.time.Instant;

public record JooptickRequest(ImpAttempt.RequestId requestId, Instant timeout) {}
