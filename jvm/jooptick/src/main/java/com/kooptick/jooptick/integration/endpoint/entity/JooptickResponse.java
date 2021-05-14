package com.kooptick.jooptick.integration.endpoint.entity;

import com.kooptick.jooptick.entity.integration.ImportAttempt;

public record JooptickResponse(ImportAttempt.RequestId requestId, ImportAttempt.Result result) {}
