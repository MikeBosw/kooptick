package com.loopathena.scaffold.common.json;

import static com.google.gson.internal.bind.TypeAdapters.JSON_ELEMENT;

import com.google.gson.Gson;
import com.google.gson.JsonPrimitive;
import com.google.gson.TypeAdapter;
import com.google.gson.TypeAdapterFactory;
import com.google.gson.reflect.TypeToken;
import com.google.gson.stream.JsonReader;
import com.google.gson.stream.JsonWriter;
import java.io.IOException;
import java.time.ZoneId;

final class ZoneIdTypeAdapterFactory implements TypeAdapterFactory {
  private ZoneIdTypeAdapterFactory() {}

  public static TypeAdapterFactory create() {
    return new ZoneIdTypeAdapterFactory();
  }

  @Override
  @SuppressWarnings("unchecked")
  public <T> TypeAdapter<T> create(Gson gson, TypeToken<T> type) {
    return (TypeAdapter<T>) createImpl((TypeToken<ZoneId>) type);
  }

  private TypeAdapter<ZoneId> createImpl(TypeToken<ZoneId> type) {
    if (!ZoneId.class.isAssignableFrom(type.getRawType())) {
      return null;
    }

    return new TypeAdapter<>() {
      @Override
      public void write(JsonWriter out, ZoneId value) throws IOException {
        JSON_ELEMENT.write(out, new JsonPrimitive(value.getId()));
      }

      @Override
      public ZoneId read(JsonReader in) throws IOException {
        return ZoneId.of(JSON_ELEMENT.read(in).getAsString());
      }
    };
  }
}
