package com.kooptick.jooptick.scheduler;

import com.kooptick.jooptick.scheduler.entity.ImportRequest;
import com.kooptick.jooptick.scheduler.entity.ImportState;

/** An in-memory-only entity used to track whether anyone is currently working on this import. */
public record ImportTask(Status taskStatus, ImportRequest request, ImportState importState) {
  public enum Status {
    OWNED,
    AVAILABLE,
  }
}
