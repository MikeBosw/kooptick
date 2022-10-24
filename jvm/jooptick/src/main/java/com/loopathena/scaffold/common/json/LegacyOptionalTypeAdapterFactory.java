package com.loopathena.scaffold.common.json;

import com.google.gson.Gson;
import com.google.gson.TypeAdapter;
import com.google.gson.TypeAdapterFactory;
import com.google.gson.reflect.TypeToken;
import com.google.gson.stream.JsonReader;
import com.google.gson.stream.JsonWriter;
import java.io.IOException;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.Optional;
import javax.annotation.Nullable;

/** For Java 16 compatibility, until / unless Gson fixes it. */
final class LegacyOptionalTypeAdapterFactory implements TypeAdapterFactory {
  private LegacyOptionalTypeAdapterFactory() {}

  public static TypeAdapterFactory create() {
    return new LegacyOptionalTypeAdapterFactory();
  }

  @Override
  @SuppressWarnings("unchecked")
  public <T> TypeAdapter<T> create(Gson gson, TypeToken<T> type) {
    @SuppressWarnings("unchecked")
    Class<T> rawType = (Class<T>) type.getRawType();
    if (rawType != Optional.class) {
      return null;
    }
    Type valueType = ((ParameterizedType) type.getType()).getActualTypeArguments()[0];
    TypeToken<?> imitation = TypeToken.getParameterized(ImitationOptional.class, valueType);
    TypeAdapter<?> adapter = gson.getDelegateAdapter(this, imitation);
    @SuppressWarnings("rawtypes")
    OptionalTypeAdapter optionalTypeAdapter = new OptionalTypeAdapter(adapter);
    return optionalTypeAdapter;
  }

  public static class ImitationOptional<T> {
    @SuppressWarnings("FieldMayBeFinal")
    private volatile T value;

    public ImitationOptional(@Nullable T value) {
      this.value = value;
    }

    static <E> ImitationOptional<E> copyOf(Optional<E> optional) {
      return new ImitationOptional<>(optional.orElse(null));
    }

    Optional<T> toOptional() {
      return Optional.ofNullable(value);
    }
  }

  private static class OptionalTypeAdapter<E> extends TypeAdapter<Optional<E>> {
    private final TypeAdapter<ImitationOptional<E>> adapter;

    public OptionalTypeAdapter(TypeAdapter<ImitationOptional<E>> adapter) {
      this.adapter = adapter;
    }

    @Override
    public void write(JsonWriter out, Optional<E> value) throws IOException {
      adapter.write(out, ImitationOptional.copyOf(value));
    }

    @Override
    public Optional<E> read(JsonReader in) throws IOException {
      return adapter.read(in).toOptional();
    }
  }
}
