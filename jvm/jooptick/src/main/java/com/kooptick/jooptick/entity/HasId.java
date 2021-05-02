package com.kooptick.jooptick.entity;

import com.google.common.collect.ComparisonChain;
import javax.validation.constraints.NotNull;

public interface HasId<T extends Comparable<T>> {
  T id();

  static <T extends Comparable<T>> int compare(HasId<T> a, HasId<T> b) {
    return ComparisonChain.start().compare(a.id(), b.id()).result();
  }

  default String string() {
    return id().toString();
  }

  /**
   * A self-comparable version of {@link HasId}. Separate from HasId because not all entities with
   * ids want their {@link Object#equals} to be true just because their ids are the same.
   */
  interface ComparableById<K extends Comparable<K>, T extends ComparableById<K, T>>
      extends HasId<K>, Comparable<T> {
    @Override
    default int compareTo(@NotNull T o) {
      return HasId.compare(this, o);
    }
  }
}
