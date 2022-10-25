package com.loopathena.scaffold.common.json;

import com.google.common.collect.ImmutableList;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import java.util.Iterator;

public final class ImmutableJsonArray
    implements ImmutableJsonElement, Iterable<ImmutableJsonElement> {
  private final JsonArray array;
  private final ImmutableList<ImmutableJsonElement> elements;

  public ImmutableJsonArray(JsonArray array) {
    this.array = array.deepCopy();
    elements = deepImmutableCopy(this.array);
  }

  private ImmutableList<ImmutableJsonElement> deepImmutableCopy(JsonArray array) {
    ImmutableList.Builder<ImmutableJsonElement> elements = ImmutableList.builder();
    for (JsonElement element : array) {
      elements.add(Json.toImmutable(element));
    }
    return elements.build();
  }

  @Override
  public JsonArray deepCopy() {
    return this.array.deepCopy();
  }

  @Override
  public Iterator<ImmutableJsonElement> iterator() {
    return elements.iterator();
  }

  @Override
  public String toString() {
    return array.toString();
  }

  @Override
  public boolean equals(Object o) {
    return (o == this) || (o instanceof ImmutableJsonArray ija && ija.elements.equals(elements));
  }

  @Override
  public int hashCode() {
    return elements.hashCode();
  }

  @Override
  public JsonArray getAsJsonArray() {
    return array.deepCopy();
  }

  @Override
  public boolean isArray() {
    return true;
  }
}
