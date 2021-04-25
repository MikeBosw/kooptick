package com.worthworth.scaffold.common.json;

import com.google.gson.Gson;
import com.google.gson.TypeAdapter;
import com.google.gson.TypeAdapterFactory;
import com.google.gson.reflect.TypeToken;
import com.google.gson.stream.JsonReader;
import com.google.gson.stream.JsonWriter;
import java.io.IOException;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.ParameterizedType;
import java.util.Optional;

final class OptionalAdapterFactory implements TypeAdapterFactory {
  public static TypeAdapterFactory create() {
    return new OptionalAdapterFactory();
  }

  @SuppressWarnings("unchecked")
  private static TypeToken<Object> getValueType(TypeToken<?> type) {
    return (TypeToken<Object>)
        TypeToken.get(((ParameterizedType) type.getType()).getActualTypeArguments()[0]);
  }

  @Override
  @SuppressWarnings("unchecked")
  public <T> TypeAdapter<T> create(Gson gson, TypeToken<T> type) {
    return (TypeAdapter<T>) createImpl(gson, (TypeToken<Optional<?>>) type);
  }

  private TypeAdapter<Optional<?>> createImpl(Gson gson, TypeToken<Optional<?>> type) {
    if (!Optional.class.isAssignableFrom(type.getRawType())) {
      return null;
    }
    TypeAdapter<Object> valueAdapter = gson.getDelegateAdapter(this, getValueType(type));

    return new TypeAdapter<>() {
      @Override
      public void write(JsonWriter out, Optional<?> value) throws IOException {
        valueAdapter.write(out, value.orElse(null));
      }

      @Override
      public Optional<?> read(JsonReader in) throws IOException {
        try {
          Object value = valueAdapter.read(in);
          return (Optional<?>)
              Optional.class.getMethod("ofNullable", Object.class).invoke(type.getRawType(), value);
        } catch (IllegalAccessException | InvocationTargetException | NoSuchMethodException e) {
          throw new RuntimeException(e);
        }
      }
    };
  }
}
