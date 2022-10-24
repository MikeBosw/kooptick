package com.loopathena.scaffold.common.json;

import com.google.gson.Gson;
import com.google.gson.TypeAdapter;
import com.google.gson.TypeAdapterFactory;
import com.google.gson.reflect.TypeToken;
import com.google.gson.stream.JsonReader;
import com.google.gson.stream.JsonToken;
import com.google.gson.stream.JsonWriter;
import java.io.IOException;
import java.time.Instant;

final class InstantTypeAdapterFactory implements TypeAdapterFactory {
  private InstantTypeAdapterFactory() {}

  public static TypeAdapterFactory create() {
    return new InstantTypeAdapterFactory();
  }

  @Override
  @SuppressWarnings("unchecked")
  public <T> TypeAdapter<T> create(Gson gson, TypeToken<T> type) {
    return (TypeAdapter<T>) createImpl(gson, (TypeToken<Instant>) type);
  }

  private TypeAdapter<Instant> createImpl(Gson gson, TypeToken<Instant> type) {
    if (!Instant.class.isAssignableFrom(type.getRawType())) {
      return null;
    }
    TypeAdapter<ImitationInstant> adapter = gson.getAdapter(ImitationInstant.class);
    return new TypeAdapter<>() {
      @Override
      public void write(JsonWriter out, Instant value) throws IOException {
        adapter.write(out, new ImitationInstant(value.getEpochSecond(), value.getNano()));
      }

      @Override
      public Instant read(JsonReader in) throws IOException {
        if (in.peek() == JsonToken.STRING) {
          return Instant.parse(in.nextString());
        } else {
          ImitationInstant instant = adapter.read(in);
          return Instant.ofEpochSecond(instant.seconds, instant.nanos);
        }
      }
    };
  }

  private static class ImitationInstant {
    private final long seconds;
    private final int nanos;

    private ImitationInstant(long seconds, int nanos) {
      this.seconds = seconds;
      this.nanos = nanos;
    }
  }
}
