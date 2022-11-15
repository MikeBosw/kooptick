package com.loopathena.scaffold.common.json;

import com.google.gson.*;
import java.util.Optional;

public final class Json {
  private static final Gson PRETTY_PRINTER = new GsonBuilder().setPrettyPrinting().create();

  public static String pretty(ImmutableJsonElement element) {
    return PRETTY_PRINTER.toJson(element.getAsJsonElement());
  }

  @SuppressWarnings({"unused", "RedundantSuppression"})
  public static ImmutableJsonObject toImmutableObject(JsonElement object) {
    return new ImmutableJsonObject(object.getAsJsonObject());
  }

  @SuppressWarnings({"unused", "RedundantSuppression"})
  public static ImmutableJsonArray toImmutableArray(JsonElement object) {
    return new ImmutableJsonArray(object.getAsJsonArray());
  }

  @SuppressWarnings({"unused", "RedundantSuppression"})
  public static ImmutableJsonElement parseImmutable(String json) {
    return toImmutable(JsonParser.parseString(json));
  }

  @SuppressWarnings({"unused", "RedundantSuppression"})
  public static ImmutableJsonArray toImmutable(JsonArray array) {
    return new ImmutableJsonArray(array);
  }

  @SuppressWarnings({"unused", "RedundantSuppression"})
  public static ImmutableJsonObject toImmutable(JsonObject object) {
    return new ImmutableJsonObject(object);
  }

  public static ImmutableJsonElement toImmutable(JsonElement element) {
    ImmutableJsonElement immutable;
    if (element instanceof JsonArray ja) {
      immutable = new ImmutableJsonArray(ja);
    } else if (element instanceof JsonObject jo) {
      immutable = new ImmutableJsonObject(jo);
    } else {
      immutable = new ImmutableJsonPrimitive(element);
    }
    return immutable;
  }

  @SuppressWarnings({"unused", "RedundantSuppression"})
  public static SafeGetter from(JsonObject object) {
    return property ->
        !object.has(property)
            ? Optional.empty()
            : object.get(property).isJsonNull()
                ? Optional.empty()
                : Optional.of(object.get(property));
  }

  @SuppressWarnings({"unused", "RedundantSuppression"})
  public static SafeGetter from(ImmutableJsonObject object) {
    return property -> {
      if (!object.containsKey(property)) {
        return Optional.empty();
      }
      JsonElement element = object.get(property).deepCopy();
      return element.isJsonNull() ? Optional.empty() : Optional.of(element);
    };
  }

  public static boolean isJson(String string) {
    try {
      JsonParser.parseString(string);
      return true;
    } catch (JsonSyntaxException e) {
      return false;
    }
  }

  public interface SafeGetter {
    Optional<JsonElement> getProperty(String property);

    @SuppressWarnings({"unused", "RedundantSuppression"})
    default Optional<String> getString(String property) {
      return getProperty(property).map(JsonElement::getAsString);
    }
  }
}
