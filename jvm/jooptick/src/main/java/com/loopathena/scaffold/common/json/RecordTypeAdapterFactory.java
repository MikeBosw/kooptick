package com.loopathena.scaffold.common.json;

import static com.google.common.collect.ImmutableMap.toImmutableMap;

import com.google.common.base.Joiner;
import com.google.common.collect.HashMultimap;
import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.Multimap;
import com.google.gson.Gson;
import com.google.gson.TypeAdapter;
import com.google.gson.TypeAdapterFactory;
import com.google.gson.reflect.TypeToken;
import com.google.gson.stream.JsonReader;
import com.google.gson.stream.JsonToken;
import com.google.gson.stream.JsonWriter;
import com.loopathena.scaffold.common.text.Text;
import java.io.IOException;
import java.lang.reflect.Constructor;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.RecordComponent;
import java.util.stream.Collectors;
import javax.annotation.Nullable;

final class RecordTypeAdapterFactory implements TypeAdapterFactory {

  private RecordTypeAdapterFactory() {}

  public static RecordTypeAdapterFactory create() {
    return new RecordTypeAdapterFactory();
  }

  private static ImmutableMap<String, Object> mapArgByName(
      JsonReader reader, ImmutableList<RecordComponent> components, Gson gson) throws IOException {
    var argTypeByName =
        components.stream()
            .collect(
                toImmutableMap(RecordComponent::getName, c -> TypeToken.get(c.getGenericType())));
    ImmutableMap.Builder<String, Object> argsMapBuilder = ImmutableMap.builder();
    Multimap<String, String> matched = HashMultimap.create();
    reader.beginObject();
    while (reader.hasNext()) {
      String name = reader.nextName();
      String camel = Text.lowerSnakeToCamel(name);
      // prefer the name as given, but if it's not there, try the camel-case version
      @Nullable
      String key =
          argTypeByName.containsKey(name) ? name : argTypeByName.containsKey(camel) ? camel : null;
      if (key != null) {
        Object value = gson.getAdapter(argTypeByName.get(key)).read(reader);
        matched.put(key, name + "=" + value.toString());
        argsMapBuilder.put(key, value);
      } else {
        // just ignore extraneous fields
        reader.skipValue();
      }
    }
    reader.endObject();
    try {
      return argsMapBuilder.build();
    } catch (IllegalArgumentException e) {
      long count = matched.asMap().values().stream().filter(v -> v.size() > 1).count();
      String dupes =
          matched.asMap().values().stream()
              .filter(v -> v.size() > 1)
              .map(c -> Joiner.on(" vs ").join(c))
              .collect(Collectors.joining("; "));
      throw new DuplicateFieldDefinition(
          "duplicate field definition%s: %s".formatted(count == 1 ? "" : "s", dupes), e);
    }
  }

  @Override
  public <T> TypeAdapter<T> create(Gson gson, TypeToken<T> type) {
    @SuppressWarnings("unchecked")
    Class<T> clazz = (Class<T>) type.getRawType();
    if (!clazz.isRecord()) {
      return null;
    }
    TypeAdapter<T> delegate = gson.getDelegateAdapter(this, type);

    return new TypeAdapter<>() {
      @Override
      public void write(JsonWriter out, T value) throws IOException {
        delegate.write(out, value);
      }

      @Override
      public T read(JsonReader reader) throws IOException {
        // courtesy of https://github.com/google/gson/issues/1794
        if (reader.peek() == JsonToken.NULL) {
          reader.nextNull();
          return null;
        }
        var components = ImmutableList.copyOf(clazz.getRecordComponents());
        var argByName = mapArgByName(reader, components, gson);
        Class<?>[] argTypes = new Class<?>[components.size()];
        for (int i = 0; i < components.size(); i++) {
          argTypes[i] = components.get(i).getType();
        }
        Object[] args = new Object[components.size()];
        for (int i = 0; i < components.size(); i++) {
          args[i] = argByName.get(components.get(i).getName());
        }
        Constructor<T> constructor;
        try {
          constructor = clazz.getDeclaredConstructor(argTypes);
          constructor.setAccessible(true);
          return constructor.newInstance(args);
        } catch (NoSuchMethodException
            | InstantiationException
            | SecurityException
            | IllegalAccessException
            | IllegalArgumentException
            | InvocationTargetException e) {
          throw new RuntimeException(e);
        }
      }
    };
  }
}
