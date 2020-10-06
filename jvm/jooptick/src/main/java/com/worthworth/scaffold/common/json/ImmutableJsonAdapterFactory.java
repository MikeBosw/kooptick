package com.worthworth.scaffold.common.json;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonNull;
import com.google.gson.JsonObject;
import com.google.gson.JsonPrimitive;
import com.google.gson.TypeAdapter;
import com.google.gson.TypeAdapterFactory;
import com.google.gson.reflect.TypeToken;
import com.google.gson.stream.JsonReader;
import com.google.gson.stream.JsonWriter;
import java.io.IOException;


@SuppressWarnings("rawtypes")
public class ImmutableJsonAdapterFactory implements TypeAdapterFactory {
  private ImmutableJsonAdapterFactory() {}

  public static TypeAdapterFactory create() {
    return new ImmutableJsonAdapterFactory();
  }

  @Override
  @SuppressWarnings("unchecked")
  public <T> TypeAdapter<T> create(Gson gson, TypeToken<T> type) {
    if (!ImmutableJsonElement.class.isAssignableFrom(type.getRawType())) {
      return null;
    }
    return (TypeAdapter<T>) createImpl(gson, (TypeToken<ImmutableJsonElement>) type);
  }

  private TypeAdapter<ImmutableJsonElement> createImpl(Gson gson, TypeToken<ImmutableJsonElement> type) {
    TypeAdapter<JsonElement> gsonAdapter = getGsonAdapter(gson, type);

    return new TypeAdapter<>() {
      @Override
      public void write(JsonWriter out, ImmutableJsonElement value) throws IOException {
        gsonAdapter.write(out, value == null ? JsonNull.INSTANCE : value.deepCopy());
      }

      @Override
      public ImmutableJsonElement read(JsonReader in) throws IOException {
        return Json.toImmutable(gsonAdapter.read(in));
      }
    };
  }

  @SuppressWarnings("unchecked")
  private TypeAdapter<JsonElement> getGsonAdapter(Gson gson, TypeToken<ImmutableJsonElement> type) {
    return (TypeAdapter<JsonElement>) gson.getAdapter(getGsonType(type));
  }

  private TypeToken<? extends JsonElement> getGsonType(TypeToken<ImmutableJsonElement> type) {
    if (type.getRawType().equals(ImmutableJsonArray.class)) {
      return TypeToken.get(JsonArray.class);
    } else if (type.getRawType().equals(ImmutableJsonObject.class)) {
      return TypeToken.get(JsonObject.class);
    } else if (type.getRawType().equals(ImmutableJsonPrimitive.class)) {
      return TypeToken.get(JsonPrimitive.class);
    } else if (type.getRawType().equals(ImmutableJsonElement.class)) {
      return TypeToken.get(JsonElement.class);
    } else {
      throw new UnsupportedOperationException();
    }
  }
}
