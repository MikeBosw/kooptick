package com.kooptick.jooptick.integration.entity;

import com.kooptick.jooptick.entity.integration.ImportTask;
import com.worthworth.scaffold.entity.event.EventBusEvent;

public record ImportTerminated(ImportTask task) implements EventBusEvent {}
