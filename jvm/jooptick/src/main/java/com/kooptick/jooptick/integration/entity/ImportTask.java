package com.kooptick.jooptick.integration.entity;

import com.google.common.base.Objects;
import com.google.common.collect.ImmutableList;
import java.time.Instant;
import java.util.Optional;

/** An in-memory-only entity used to track whether anyone is currently working on this import. */
public record ImportTask(
    Availability taskAvailability,
    ImportRequest request,
    ImportState importState,
    Optional<Instant> waitUntil) {

  public ImportTask(ImportRequest request, ImportState importState) {
    this(Availability.AVAILABLE, request, importState, Optional.empty());
  }

  public ImportTask withAvailability(Availability taskAvailability) {
    return new ImportTask(taskAvailability, request, importState, waitUntil);
  }

  public ImportTask withImportState(ImportState newImportState) {
    return new ImportTask(taskAvailability, request, newImportState, waitUntil);
  }

  public ImmutableList<String> failures() {
    return importState.failures();
  }

  public ImportTask withHiatus(Instant whenToRetry) {
    return new ImportTask(taskAvailability, request, importState, Optional.of(whenToRetry));
  }

  public enum Availability {
    CLAIMED,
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
