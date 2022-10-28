package com.kooptick.jooptick.entity.imp;

import com.google.common.base.Objects;
import com.kooptick.jooptick.entity.HasId;
import com.loopathena.scaffold.common.error.RateLimitException;
import java.util.Optional;
import java.util.UUID;

public record ImpTasklet(
    UUID id,
    String name,
    Optional<TaskletOwner> owner,
    IntegrationStep step,
    Optional<ImpStateTransformer> result)
    implements HasId<UUID> {

  public ImpTasklet withNoOwner() {
    return new ImpTasklet(id, name, Optional.empty(), step, result);
  }

  public ImpTasklet withOwner(String owner) {
    return new ImpTasklet(id, name, Optional.of(new TaskletOwner(owner)), step, result);
  }

  public ImpTasklet(String name, IntegrationStep step) {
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
    ImpTasklet that = (ImpTasklet) o;
    return Objects.equal(id, that.id);
  }

  @Override
  public int hashCode() {
    return Objects.hashCode(id);
  }

  public record TaskletOwner(String id) {}

  public interface IntegrationStep {
    ImpStateTransformer prepareTransformation() throws RateLimitException, InterruptedException;
  }

  public interface ImpStateTransformer {
    /** An idempotent transformation on a task. */
    ImpState transform(ImpTask task);
  }
}
