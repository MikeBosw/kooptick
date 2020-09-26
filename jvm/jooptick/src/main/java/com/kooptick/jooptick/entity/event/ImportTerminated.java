package com.kooptick.jooptick.entity.event;

import com.kooptick.jooptick.integration.entity.ImportTask;

public record ImportTerminated(ImportTask task) implements EventBusEvent {}
