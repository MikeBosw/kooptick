package com.worthworth.scaffold.common.json;

import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import java.util.Optional;

public final class Json {
  @SuppressWarnings({"unused", "RedundantSuppression"})
  public static ImmutableJsonObject toImmutableObject(JsonElement object) {
    return (object instanceof ImmutableJsonObject ijo)
        ? ijo
        : new ImmutableJsonObject(object.getAsJsonObject());
  }

  @SuppressWarnings({"unused", "RedundantSuppression"})
  public static ImmutableJsonArray toImmutableArray(JsonElement object) {
    return (object instanceof ImmutableJsonArray ija)
        ? ija
        : new ImmutableJsonArray(object.getAsJsonArray());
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
    ImmutableJsonElement copy;
    if (element instanceof JsonArray ja) {
      copy = new ImmutableJsonArray(ja);
    } else if (element instanceof JsonObject jo) {
      copy = new ImmutableJsonObject(jo);
    } else {
      copy = new ImmutableJsonPrimitive(element);
    }
    return copy;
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
    return property ->
        !object.containsKey(property)
            ? Optional.empty()
            : object.get(property).isJsonNull()
                ? Optional.empty()
                : Optional.of(object.get(property));
  }

  public interface SafeGetter {
    Optional<JsonElement> getProperty(String property);

    @SuppressWarnings({"unused", "RedundantSuppression"})
    default Optional<String> getString(String property) {
      return getProperty(property).map(JsonElement::getAsString);
    }
  }
}
