package com.kooptick.jooptick.entity.imp;

import static com.google.common.base.Preconditions.checkState;
import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.base.Objects;
import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import java.time.Instant;
import java.util.Optional;

/** An in-memory-only entity used to track whether anyone is currently working on this import. */
public record ImpTask(
    TaskAvailability availability,
    ImpSpec request,
    ImpState impState,
    Optional<Instant> waitUntil,
    ImmutableList<ImpTasklet> tasklets,
    VendorFetchHint vendorFetchHint,
    OnceTaskletsCompleted onceTaskletsCompleted) {

  public ImpTask(ImpSpec request, ImpState impState, VendorFetchHint vendorFetchHint) {
    this(
        TaskAvailability.AVAILABLE,
        request,
        impState,
        Optional.empty(),
        ImmutableList.of(),
        vendorFetchHint,
        OnceTaskletsCompleted.CONTINUE_IF_POSSIBLE);
  }

  public ImpTask withAvailability(TaskAvailability taskAvailability) {
    return new ImpTask(
        taskAvailability,
        request,
        impState,
        waitUntil,
        tasklets,
        vendorFetchHint,
        onceTaskletsCompleted);
  }

  public ImpTask withImpState(ImpState newImpState) {
    return new ImpTask(
        availability,
        request,
        newImpState,
        waitUntil,
        tasklets,
        vendorFetchHint,
        onceTaskletsCompleted);
  }

  public ImpTask withHiatus(Instant whenToRetry) {
    return new ImpTask(
        availability,
        request,
        impState,
        Optional.of(whenToRetry),
        tasklets,
        vendorFetchHint,
        onceTaskletsCompleted);
  }

  public ImpTask withTasklets(
      ImmutableList<ImpTasklet> tasklets, OnceTaskletsCompleted onceTaskletsCompleted) {
    checkState(this.tasklets.isEmpty());
    return new ImpTask(
        availability,
        request,
        impState,
        waitUntil,
        tasklets,
        vendorFetchHint,
        onceTaskletsCompleted);
  }

  public ImpTask withoutTasklets(ImmutableSet<ImpTasklet> tasklets) {
    return new ImpTask(
        availability,
        request,
        impState,
        waitUntil,
        this.tasklets.stream().filter(t -> !tasklets.contains(t)).collect(toImmutableList()),
        vendorFetchHint,
        onceTaskletsCompleted);
  }

  public ImpTask withTaskletUpdated(ImpTasklet tasklet) {
    return new ImpTask(
        availability,
        request,
        impState,
        waitUntil,
        tasklets.stream()
            .map(t -> tasklet.id().equals(t.id()) ? tasklet : t)
            .collect(toImmutableList()),
        vendorFetchHint,
        onceTaskletsCompleted);
  }

  public ImpTask withTaskletRemoved(ImpTasklet tasklet) {
    return new ImpTask(
        availability,
        request,
        impState,
        waitUntil,
        tasklets.stream().filter(t -> !tasklet.id().equals(t.id())).collect(toImmutableList()),
        vendorFetchHint,
        onceTaskletsCompleted);
  }

  public ImmutableList<String> failures() {
    return impState.history().failures();
  }

  @Override
  public boolean equals(Object o) {
    if (this == o) {
      return true;
    }
    if (o == null || getClass() != o.getClass()) {
      return false;
    }
    ImpTask that = (ImpTask) o;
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

  public enum VendorFetchHint {
    SKIP_FETCH,
    WITH_FETCH;

    public boolean skipFetch() {
      return this == SKIP_FETCH;
    }
  }
}
