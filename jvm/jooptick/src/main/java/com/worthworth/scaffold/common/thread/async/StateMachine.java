package com.worthworth.scaffold.common.thread.async;

import javax.annotation.concurrent.NotThreadSafe;

/**
 * A component for kicking off time-consuming background work and understanding the current state of
 * the system. Tracks what needs to be done for each entity, what is in the process of being done,
 * and what has been done already. {@link StateMachine} does not do heavy lifting itself; rather, it
 * is the one and only place where coordination happens between the heavy lifters.
 *
 * <p>What needs to happen next? Ok, heavy lifter foo, go do that. What needs to happen next? Heavy
 * lifter bar, you're up. And so on.
 *
 * <p>{@link StateMachine} is responsible for its own recovery upon restart. This recovery, if any,
 * must happen inside {@link #init}.
 *
 * <p>For each type of entity/work, a {@link StateMachine} is not by default scalable and its public
 * methods are not to be called by multiple threads. In fact, there should exist at most one {@link
 * StateMachine} instance (per entity type) not just in the process but in the entire <b>system</b>
 * - unless the system shards work, in which case it's one instance per shard (per entity type).
 *
 * @param <R> Reference to an entity whose work to manage.
 */
@NotThreadSafe
public interface StateMachine<R> {
  /**
   * This method gets called by {@link StateMachineLoop} exactly once, prior to {@link #step}.
   * Arranges whatever state the system needs to be in prior to commencement of work.
   *
   * <p>All methods in {@link StateMachine} are called by the same, single thread.
   */
  void init();

  /**
   * Initiates work as necessary and tracks the referenced entity's state. Calls the given callback
   * if more work will (or might be) needed later. Within reason, implementations should be
   * non-blocking.
   *
   * <p>This method is called by {@link StateMachineLoop} only after {@link #init} has returned.
   *
   * <p>All methods in {@link StateMachine} are called by the same, single thread.
   *
   * @param ref a reference, such as a UUID, that specifies the entity on which to do work
   * @param onNeedsFurtherAttention a callback for re-enqueuing the given entity for further work
   */
  void step(R ref, Runnable onNeedsFurtherAttention);
}
