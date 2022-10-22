package com.kooptick.jooptick.ignite.imports;

import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.loopathena.scaffold.entity.event.EventBusEvent;

final class Entities {
  record AttemptNeedsAttention(ImpAttempt.Request request) implements EventBusEvent {}
}
