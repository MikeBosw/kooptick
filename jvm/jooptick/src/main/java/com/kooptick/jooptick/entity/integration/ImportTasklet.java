package com.kooptick.jooptick.entity.integration;

import com.google.common.base.Objects;
import com.kooptick.jooptick.entity.HasId;
import com.worthworth.scaffold.common.error.RateLimitException;
import java.util.Optional;
import java.util.UUID;

public record ImportTasklet(
    UUID id,
    String name,
    Optional<TaskletOwner> owner,
    IntegrationStep step,
    Optional<ImportStateTransformer> result)
    implements HasId<UUID> {

  public ImportTasklet withNoOwner() {
    return new ImportTasklet(id, name, Optional.empty(), step, result);
  }

  public ImportTasklet withOwner(String owner) {
    return new ImportTasklet(id, name, Optional.of(new TaskletOwner(owner)), step, result);
  }

  public ImportTasklet(String name, IntegrationStep step) {
    this(UUID.randomUUID(), name, Optional.empty(), step, Optional.empty());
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

  public record TaskletOwner(String id) {}

  public interface IntegrationStep {
    ImportStateTransformer prepareTransformation() throws RateLimitException;
  }

  public interface ImportStateTransformer {
    /** An idempotent transformation on a task. */
    ImportState transform(ImportTask task);
  }
}
