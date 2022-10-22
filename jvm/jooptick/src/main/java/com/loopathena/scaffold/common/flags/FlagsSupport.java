package com.loopathena.scaffold.common.flags;

import java.util.Optional;
import java.util.function.Consumer;

public final class FlagsSupport {
  private FlagsSupport() {}

  public static final class AbstractVar<T> implements Var<T> {
    private final String name;
    private final T fallback;
    private final FromString<T> parser;
    private final Class<T> type;
    private volatile T value;

    AbstractVar(String name, T fallback, FromString<T> parser, Class<T> type) {
      this.name = name;
      this.fallback = fallback;
      this.parser = parser;
      this.type = type;
    }

    @Override
    public T get() {
      if (value != null) {
        return value;
      }
      // the computation is deterministic and the value field is volatile. if multiple threads
      // update value, that's ok.
      value =
          Optional.ofNullable(System.getenv(name))
              .map(String::strip)
              .filter(s -> !s.isBlank())
              .map(parser::parse)
              .orElse(fallback);
      return value;
    }

    @Override
    public String name() {
      return name;
    }

    public Class<T> type() {
      return type;
    }

    @Override
    public String toString() {
      return "EnvVar{" + "name='" + name + '\'' + ", type=" + type.getSimpleName() + '}';
    }
  }

  public interface FromString<T> {
    T parse(String s);
  }

  public static final class EnvVarBuilder {
    private final String name;
    private final Consumer<AbstractVar<?>> listener;

    EnvVarBuilder(String name, Consumer<AbstractVar<?>> listener) {
      this.name = name;
      this.listener = listener;
    }

    public AbstractVar<Boolean> value(boolean fallback) {
      var flag = new AbstractVar<>(name, fallback, FlagsSupport::parseBoolean, Boolean.class);
      listener.accept(flag);
      return flag;
    }

    public AbstractVar<Double> value(double fallback) {
      var flag =
          new AbstractVar<>(name, fallback, s -> Double.parseDouble(s.strip()), Double.class);
      listener.accept(flag);
      return flag;
    }

    public AbstractVar<Integer> value(int fallback) {
      var flag = new AbstractVar<>(name, fallback, s -> Integer.parseInt(s.strip()), Integer.class);
      listener.accept(flag);
      return flag;
    }

    public AbstractVar<Long> value(long fallback) {
      var flag = new AbstractVar<>(name, fallback, s -> Long.parseLong(s.strip()), Long.class);
      listener.accept(flag);
      return flag;
    }

    public AbstractVar<String> value(String fallback) {
      var flag = new AbstractVar<>(name, fallback, String::strip, String.class);
      listener.accept(flag);
      return flag;
    }
  }

  private static boolean parseBoolean(String s) {
    return s.strip().toLowerCase().matches("^true$|^yes$|^t$|^y$");
  }
}
