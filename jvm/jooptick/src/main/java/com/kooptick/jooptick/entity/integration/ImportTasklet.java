package com.kooptick.jooptick.entity.integration;

import com.google.common.base.Objects;
import com.worthworth.scaffold.common.error.RateLimitException;
import java.util.Optional;
import java.util.UUID;

public record ImportTasklet(
    UUID id,
    String name,
    TaskletAvailability availability,
    IntegrationStep step,
    Optional<ImportStateTransformer> result) {

  public ImportTasklet withAvailability(TaskletAvailability availability) {
    return new ImportTasklet(id, name, availability, step, result);
  }

  public ImportTasklet(String name, IntegrationStep step) {
    this(UUID.randomUUID(), name, TaskletAvailability.AVAILABLE, step, Optional.empty());
  }

  @Override
  public boolean equals(Object o) {
    if (this == o) {
      return true;
    }
    if (o == null || getClass() != o.getClass()) {
      return false;
    }
    ImportTasklet that = (ImportTasklet) o;
    return Objects.equal(id, that.id);
  }

  @Override
  public int hashCode() {
    return Objects.hashCode(id);
  }

  public enum TaskletAvailability {
    CLAIMED,
    AVAILABLE,
  }

  public interface IntegrationStep {
    ImportStateTransformer prepareTransformation() throws RateLimitException;
  }

  public interface ImportStateTransformer {
    /** An idempotent transformation on a task. */
    ImportState transform(ImportTask task);
  }
}
