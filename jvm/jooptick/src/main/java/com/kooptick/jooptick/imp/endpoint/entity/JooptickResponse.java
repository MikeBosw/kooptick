package com.kooptick.jooptick.imp.endpoint.entity;

import com.kooptick.jooptick.entity.imp.ImpAttempt;

public record JooptickResponse(ImpAttempt.RequestId requestId, ImpAttempt.Result result) {}
