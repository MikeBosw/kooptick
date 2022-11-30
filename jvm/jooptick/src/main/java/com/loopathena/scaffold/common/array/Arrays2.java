package com.loopathena.scaffold.common.array;

import com.google.common.collect.Streams;
import java.util.Arrays;

public final class Arrays2 {

  public interface ArrayConstructor<E> {
    E[] create(int len);
  }

  public static <E> E[] concat(ArrayConstructor<E> constructor, E[] first, E... rest) {
    return Streams.concat(Arrays.stream(first), Arrays.stream(rest)).toArray(constructor::create);
  }

  @SuppressWarnings("unchecked")
  private static <E> E[] createArray(int len) {
    return (E[]) new Object[len];
  }
}
