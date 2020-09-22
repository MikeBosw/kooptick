package com.kooptick.jooptick.scheduler.entity;

public record ImportState(ImportStatus status) {
  public ImportState() {
    this(ImportStatus.NOT_YET_STARTED);
  }
}
