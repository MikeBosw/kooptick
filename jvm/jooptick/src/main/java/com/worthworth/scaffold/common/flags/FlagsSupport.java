package com.worthworth.scaffold.common.flags;

import java.util.Optional;
import java.util.function.Consumer;

public final class FlagsSupport {
  private FlagsSupport() {}

  public sealed interface EnvVar<T> permits AbstractEnvVar {
    T get();

    String name();
  }

  public static final class AbstractEnvVar<T> implements EnvVar<T> {
    private final String name;
    private final T fallback;
    private final FromString<T> parser;
    private final Class<T> type;

    AbstractEnvVar(String name, T fallback, FromString<T> parser, Class<T> type) {
      this.name = name;
      this.fallback = fallback;
      this.parser = parser;
      this.type = type;
    }

    @Override
    public T get() {
      return Optional.ofNullable(System.getenv(name))
          .map(String::strip)
          .filter(s -> !s.isBlank())
          .map(parser::parse)
          .orElse(fallback);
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
    private final Consumer<AbstractEnvVar<?>> listener;

    EnvVarBuilder(String name, Consumer<AbstractEnvVar<?>> listener) {
      this.name = name;
      this.listener = listener;
    }

    public AbstractEnvVar<Boolean> value(boolean fallback) {
      var flag = new AbstractEnvVar<>(name, fallback, FlagsSupport::parseBoolean, Boolean.class);
      listener.accept(flag);
      return flag;
    }

    public AbstractEnvVar<Double> value(double fallback) {
      var flag =
          new AbstractEnvVar<>(name, fallback, s -> Double.parseDouble(s.strip()), Double.class);
      listener.accept(flag);
      return flag;
    }

    public AbstractEnvVar<Integer> value(int fallback) {
      var flag =
          new AbstractEnvVar<>(name, fallback, s -> Integer.parseInt(s.strip()), Integer.class);
      listener.accept(flag);
      return flag;
    }

    public AbstractEnvVar<Long> value(long fallback) {
      var flag = new AbstractEnvVar<>(name, fallback, s -> Long.parseLong(s.strip()), Long.class);
      listener.accept(flag);
      return flag;
    }

    public AbstractEnvVar<String> value(String fallback) {
      var flag = new AbstractEnvVar<>(name, fallback, String::strip, String.class);
      listener.accept(flag);
      return flag;
    }
  }

  private static boolean parseBoolean(String s) {
    return s.strip().toLowerCase().matches("^true$|^yes$|^t$|^y$");
  }
}
