package com.kooptick.jooptick.entity.integration;

import static com.google.common.base.Preconditions.checkState;
import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.base.Objects;
import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import java.time.Instant;
import java.util.Optional;

/** An in-memory-only entity used to track whether anyone is currently working on this import. */
public record ImportTask(
    TaskAvailability availability,
    ImportRequest request,
    ImportState importState,
    Optional<Instant> waitUntil,
    ImmutableList<ImportTasklet> tasklets) {

  public ImportTask(ImportRequest request, ImportState importState) {
    this(TaskAvailability.AVAILABLE, request, importState, Optional.empty(), ImmutableList.of());
  }

  public ImportTask withAvailability(TaskAvailability taskAvailability) {
    return new ImportTask(taskAvailability, request, importState, waitUntil, tasklets);
  }

  public ImportTask withImportState(ImportState newImportState) {
    return new ImportTask(availability, request, newImportState, waitUntil, tasklets);
  }

  public ImportTask withHiatus(Instant whenToRetry) {
    return new ImportTask(availability, request, importState, Optional.of(whenToRetry), tasklets);
  }

  public ImportTask withTasklets(ImmutableList<ImportTasklet> tasklets) {
    checkState(this.tasklets.isEmpty());
    return new ImportTask(availability, request, importState, waitUntil, tasklets);
  }

  public ImportTask withoutTasklets(ImmutableSet<ImportTasklet> tasklets) {
    return new ImportTask(
        availability,
        request,
        importState,
        waitUntil,
        this.tasklets.stream().filter(t -> !tasklets.contains(t)).collect(toImmutableList()));
  }

  public ImportTask withTaskletUpdated(ImportTasklet tasklet) {
    return new ImportTask(
        availability,
        request,
        importState,
        waitUntil,
        tasklets.stream()
            .map(t -> tasklet.id().equals(t.id()) ? tasklet : t)
            .collect(toImmutableList()));
  }

  public ImportTask withTaskletRemoved(ImportTasklet tasklet) {
    return new ImportTask(
        availability,
        request,
        importState,
        waitUntil,
        tasklets.stream().filter(t -> !tasklet.id().equals(t.id())).collect(toImmutableList()));
  }

  public ImmutableList<String> failures() {
    return importState.history().failures();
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

  public enum TaskAvailability {
    CLAIMED,
    AVAILABLE,
  }
}
