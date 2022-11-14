package com.loopathena.scaffold.common.thread.async;

import java.time.Duration;
import java.util.Collection;

public interface PollingRecipe<R> {
  /** Queries for and returns a collection of entities for which work may need to be done. */
  Collection<R> queryEntitiesToExamine();

  Duration interval();
}
