package com.kooptick.jooptick.ignite;

import com.kooptick.jooptick.entity.integration.ImportAttempt;
import com.worthworth.scaffold.entity.event.EventBusEvent;

final class Entities {
  record AttemptNeedsAttention(ImportAttempt.Request request) implements EventBusEvent {}
}
