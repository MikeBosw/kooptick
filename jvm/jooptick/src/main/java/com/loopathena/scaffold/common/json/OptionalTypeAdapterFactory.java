package com.loopathena.scaffold.common.json;

import com.google.gson.Gson;
import com.google.gson.TypeAdapter;
import com.google.gson.TypeAdapterFactory;
import com.google.gson.reflect.TypeToken;
import com.google.gson.stream.JsonReader;
import com.google.gson.stream.JsonToken;
import com.google.gson.stream.JsonWriter;
import java.io.IOException;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.Optional;

/** For Java 16 compatibility, until / unless Gson fixes it. */
final class OptionalTypeAdapterFactory implements TypeAdapterFactory {
  private OptionalTypeAdapterFactory() {}

  public static TypeAdapterFactory create() {
    return new OptionalTypeAdapterFactory();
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
    TypeAdapter<?> adapter = gson.getAdapter(TypeToken.get(valueType));
    @SuppressWarnings("rawtypes")
    OptionalTypeAdapter optionalTypeAdapter = new OptionalTypeAdapter(adapter);
    return optionalTypeAdapter;
  }

  private static class OptionalTypeAdapter<E> extends TypeAdapter<Optional<E>> {
    private final TypeAdapter<E> adapter;

    public OptionalTypeAdapter(TypeAdapter<E> adapter) {
      this.adapter = adapter;
    }

    @Override
    public void write(JsonWriter out, Optional<E> value) throws IOException {
      if (value.isPresent()) {
        adapter.write(out, value.get());
      } else {
        out.jsonValue("null");
      }
    }

    @Override
    public Optional<E> read(JsonReader in) throws IOException {
      if (in.peek() == JsonToken.NULL) {
        in.nextNull();
        return Optional.empty();
      }
      return Optional.ofNullable(adapter.read(in));
    }
  }
}
