package com.loopathena.scaffold.common.thread.async;

import java.time.Duration;
import java.util.Collection;
import java.util.function.Supplier;
import javax.annotation.concurrent.NotThreadSafe;

/**
 * A component for kicking off time-consuming background work and understanding the current state of
 * the system, for a given type of entity and work. Tracks what needs to be done for each such
 * entity, what is in the process of being done, and what has been done already. {@link
 * StateMachine} does not do heavy lifting itself; rather, it is the one and only place where the
 * status of a given task gets updated - whether in memory or in the database. The StateMachine may
 * react to external events or poll the database.
 *
 * <p>What needs to happen next? Ok, heavy lifter foo, go do that (asynchronously). What needs to
 * happen next? Heavy lifter bar, you're up. And so on.
 *
 * <p>{@link StateMachine} is responsible for its own recovery upon restart. This recovery, if any,
 * must happen inside {@link #init}.
 *
 * <p>For each type of entity/work, a {@link StateMachine} is not by default thread-safe. In fact,
 * there should exist at most one {@link StateMachine} instance (per entity type) not just in the
 * process but in the entire <b>system</b> - unless the system shards work, in which case it's one
 * instance per shard (per entity type).
 *
 * @param <R> Reference to an entity whose work to manage. For example, a Kooptian.
 */
@NotThreadSafe
public interface StateMachine<R> {
  /**
   * This method gets called by {@link StateMachineLoop} exactly once, prior to {@link #step}.
   * Arranges whatever state the system needs to be in prior to commencement of work. It may not be
   * necessary to do anything in this method. Just ensure that when this method has exited, step()
   * can be called on any entity any number of times.
   *
   * <p>This method and {@link #step} are called by the same, single thread.
   */
  void init();

  /**
   * This method gets called by {@link StateMachineLoop} when a given entity *may* require work to
   * be done. Initiates the work - if any - and tracks the referenced entity's state. Calls the
   * given callback if more work will (or might be) needed later. Within reason, implementations
   * should be non-blocking. Idempotent if no relevant external state has changed between two calls,
   * that is, it should be safe for {@link StateMachineLoop} to call step() any number of times on
   * the same entity.
   *
   * <p>This method is called by {@link StateMachineLoop} only after {@link #init} has returned.
   *
   * <p>This method and {@link #init} are called by the same, single thread.
   *
   * @param ref a reference, such as a UUID, that specifies the entity on which to do work
   * @param onNeedsFurtherAttention immediately re-enqueues the given entity for further attention.
   *     Can be called from any thread. Can be cached if necessary on a per-entity basis. Note that
   *     the purpose of onNeedsFurtherAttention is just to improve responsiveness. If the entity
   *     needs further attention, {@link StateMachineLoop} will detect as much at some point anyway,
   *     whether or not you use this callback.
   */
  void step(R ref, Runnable onNeedsFurtherAttention);

  /** The nanny that polls on a regular basis for entities potentially needing attention. */
  PollingRecipe<R> polling();

  default <E> PollingRecipe<E> recipe(Supplier<Collection<E>> cmd, Duration interval) {
    return new PollingRecipeImpl<>(cmd, interval);
  }
}
