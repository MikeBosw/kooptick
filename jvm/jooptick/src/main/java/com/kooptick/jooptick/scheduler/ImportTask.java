package com.kooptick.jooptick.scheduler;

import com.google.common.base.Objects;
import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.scheduler.entity.ImportRequest;
import com.kooptick.jooptick.scheduler.entity.ImportState;
import java.time.Instant;
import java.util.Optional;

/** An in-memory-only entity used to track whether anyone is currently working on this import. */
public record ImportTask(
    Status taskStatus,
    ImportRequest request,
    ImportState importState,
    Optional<Instant> waitUntil) {

  public ImportTask withStatus(Status taskStatus) {
    return new ImportTask(taskStatus, request, importState, waitUntil);
  }

  public ImportTask withImportState(ImportState newImportState) {
    return new ImportTask(taskStatus, request, newImportState, waitUntil);
  }

  public ImmutableList<String> failures() {
    return importState.failures();
  }

  public ImportTask withHiatus(Instant whenToRetry) {
    return new ImportTask(taskStatus, request, importState, Optional.of(whenToRetry));
  }

  public enum Status {
    OWNED,
    AVAILABLE,
  }

  @Override
  public boolean equals(Object o) {
    if (this == o) {
      return true;
    }
    if (o == null || getClass() != o.getClass()) {
      return false;
    }
    ImportTask that = (ImportTask) o;
    return Objects.equal(request, that.request);
  }

  @Override
  public int hashCode() {
    return Objects.hashCode(request);
  }
}
