package com.loopathena.scaffold.common.json;

import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;

public interface ImmutableJsonElement {
  @SuppressWarnings({"unused", "RedundantSuppression"})
  default ImmutableJsonObject getAsImmutableJsonObject() {
    return Json.toImmutable(this.getAsJsonObject());
  }

  @SuppressWarnings({"unused", "RedundantSuppression"})
  default ImmutableJsonArray getAsImmutableJsonArray() {
    return Json.toImmutable(this.getAsJsonArray());
  }

  default JsonObject getAsJsonObject() {
    return deepCopy().getAsJsonObject();
  }

  default JsonArray getAsJsonArray() {
    return deepCopy().getAsJsonArray();
  }

  default JsonElement getAsJsonElement() {
    return deepCopy();
  }

  JsonElement deepCopy();

  default ImmutableJsonPrimitive getAsPrimitive() {
    throw new UnsupportedOperationException("Not a JSON primitive.");
  }

  default boolean isPrimitive() {
    return false;
  }

  default boolean isObject() {
    return false;
  }

  default boolean isArray() {
    return false;
  }

  default int getAsInt() {
    return getAsPrimitive().getAsInt();
  }

  default String getAsString() {
    return getAsPrimitive().getAsString();
  }

  default Boolean getAsBoolean() {
    return getAsPrimitive().getAsBoolean();
  }

  default boolean isJsonNull() {
    return getAsPrimitive().isJsonNull();
  }
}
