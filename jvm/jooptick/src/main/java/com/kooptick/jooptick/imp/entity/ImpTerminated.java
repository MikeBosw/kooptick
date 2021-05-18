package com.kooptick.jooptick.imp.entity;

import com.kooptick.jooptick.entity.imp.ImpTask;
import com.worthworth.scaffold.entity.event.EventBusEvent;

public record ImpTerminated(ImpTask task) implements EventBusEvent {}
