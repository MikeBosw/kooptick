package com.loopathena.scaffold.common.thread.async;

import java.time.Duration;
import java.util.Collection;
import java.util.function.Supplier;

/** Queries for entities for which work may need to be done at a regular interval. */
record PollingRecipeImpl<R>(Supplier<Collection<R>> cmd, Duration interval)
    implements PollingRecipe<R> {
  @Override
  public Collection<R> queryEntitiesToExamine() {
    return cmd.get();
  }
}
