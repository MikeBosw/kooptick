package com.kooptick.jooptick.entity.event;

import com.kooptick.jooptick.integration.entity.ImportTask;
import com.worthworth.scaffold.entity.event.EventBusEvent;

public record ImportTerminated(ImportTask task) implements EventBusEvent {}
