package com.kooptick.jooptick.scheduler.entity;

public record ImportState(ImportRequestId requestId, ImportStatus status) {
  public ImportState(ImportRequestId requestId) {
    this(requestId, ImportStatus.NOT_YET_STARTED);
  }
}
