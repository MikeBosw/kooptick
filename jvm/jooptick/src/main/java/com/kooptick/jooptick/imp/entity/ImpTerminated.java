package com.kooptick.jooptick.imp.entity;

import com.kooptick.jooptick.entity.imp.ImpTask;
import com.loopathena.scaffold.entity.event.EventBusEvent;

public record ImpTerminated(ImpTask task) implements EventBusEvent {}
