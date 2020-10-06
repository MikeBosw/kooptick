package com.worthworth.scaffold.common.json;

import static com.google.gson.internal.bind.TypeAdapters.JSON_ELEMENT;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonPrimitive;
import com.google.gson.TypeAdapter;
import com.google.gson.stream.JsonReader;
import com.google.gson.stream.JsonWriter;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.google.inject.Singleton;
import java.io.IOException;
import java.time.ZoneId;

public class JsonModule extends AbstractModule {
  @Singleton
  @Provides
  Gson provideGson() {
    return new GsonBuilder()
        .registerTypeAdapterFactory(ImmutableJsonAdapterFactory.create())
        .registerTypeAdapter(ZoneId.class, new TypeAdapter<ZoneId>() {
          @Override
          public void write(JsonWriter out, ZoneId value) throws IOException {
            JSON_ELEMENT.write(out, new JsonPrimitive(value.getId()));
          }

          @Override
          public ZoneId read(JsonReader in) throws IOException {
            return ZoneId.of(JSON_ELEMENT.read(in).getAsString());
          }
        })
        .registerTypeAdapterFactory(ImmutableCollectionAdapterFactory.create())
        .create();
  }
}
