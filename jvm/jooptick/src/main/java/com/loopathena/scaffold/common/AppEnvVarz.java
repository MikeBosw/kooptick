package com.loopathena.scaffold.common;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.base.Preconditions.checkNotNull;

import com.google.common.collect.Maps;
import java.util.concurrent.ConcurrentMap;

public final class AppEnvVarz {
  private static final ConcurrentMap<String, Object> vars = Maps.newConcurrentMap();

  private static <T> void setOnce(String name, T value) {
    checkNotNull(name);
    checkNotNull(value);
    checkArgument(!name.isBlank() && name.trim().equals(name));
    var previous = vars.putIfAbsent(name, value);
    if (previous != null && previous != value) {
      throw new IllegalStateException(
          "already set %s to %s; cannot set it to %s".formatted(name, previous, value));
    }
  }

  @SuppressWarnings({"unchecked", "unused", "RedundantSuppression"})
  private static <T> T get(String name, Class<T> type) {
    var value = (T) vars.get(name);
    checkArgument(type.isInstance(value));
    return value;
  }

  /**
   * @throws IllegalStateException if the app has already been set to something else
   */
  public static void setApp(App app) {
    setOnce("app", app);
  }

  public static App app() {
    return get("app", App.class);
  }
}
