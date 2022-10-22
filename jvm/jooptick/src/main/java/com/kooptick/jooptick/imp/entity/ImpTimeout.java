package com.kooptick.jooptick.imp.entity;

import com.kooptick.jooptick.entity.imp.ImpTask;
import com.loopathena.scaffold.entity.event.EventBusEvent;

public record ImpTimeout(ImpTask task) implements EventBusEvent {}
