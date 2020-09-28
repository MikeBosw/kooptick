package com.worthworth.scaffold.common.json;

import com.google.common.collect.ImmutableList;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import java.util.Iterator;

public final class ImmutableJsonArray extends ImmutableJsonElement
    implements Iterable<JsonElement> {
  private final JsonArray array;
  private final ImmutableList<JsonElement> elements;

  public ImmutableJsonArray(JsonArray array) {
    this.array = deepImmutableCopy(array);
    elements = ImmutableList.copyOf(this.array);
  }

  private JsonArray deepImmutableCopy(JsonArray array) {
    if (array.size() != 0) {
      JsonArray result = new JsonArray(array.size());
      for (JsonElement element : array) {
        result.add(Json.toImmutable(element));
      }
      return result;
    }
    return array;
  }

  @Override
  public ImmutableJsonArray deepCopy() {
    return this;
  }

  @Override
  public Iterator<JsonElement> iterator() {
    return elements.iterator();
  }

  @Override
  public String toString() {
    return array.toString();
  }

  @Override
  public boolean equals(Object o) {
    return (o == this)
        || (o instanceof ImmutableJsonArray ija && ija.elements.equals(elements))
        || (o instanceof JsonArray ja && ja.equals(this.array));
  }

  @Override
  public int hashCode() {
    return elements.hashCode();
  }

  @Override
  public boolean isJsonArray() {
    return true;
  }

  @Override
  public JsonArray getAsJsonArray() {
    return array.deepCopy();
  }
}
