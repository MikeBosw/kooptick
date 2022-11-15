package com.loopathena.scaffold.common.json;

import com.google.common.collect.ImmutableSortedMap;
import com.google.gson.JsonElement;
import com.google.gson.JsonNull;
import com.google.gson.JsonObject;
import com.google.gson.JsonPrimitive;
import com.loopathena.scaffold.common.map.DefaultMap;
import java.util.Collection;
import java.util.Set;
import javax.validation.constraints.NotNull;

public final class ImmutableJsonObject
    implements ImmutableJsonElement, DefaultMap<String, ImmutableJsonElement> {

  private final ImmutableSortedMap<String, ImmutableJsonElement> elements;
  private final JsonObject object;

  ImmutableJsonObject(JsonObject object) {
    this.elements = deepImmutableCopy(object.deepCopy());
    this.object = mapToObject(this.elements);
  }

  private static JsonObject mapToObject(ImmutableSortedMap<String, ImmutableJsonElement> elements) {
    JsonObject object = new JsonObject();
    elements.forEach((k, v) -> object.add(k, v.deepCopy()));
    return object;
  }

  private ImmutableSortedMap<String, ImmutableJsonElement> deepImmutableCopy(JsonObject object) {
    ImmutableSortedMap.Builder<String, ImmutableJsonElement> result =
        ImmutableSortedMap.naturalOrder();
    for (Entry<String, JsonElement> entry : object.entrySet()) {
      result.put(entry.getKey(), Json.toImmutable(entry.getValue()));
    }
    return result.build();
  }

  @Override
  public Set<String> keySet() {
    return elements.keySet();
  }

  @Override
  public Collection<ImmutableJsonElement> values() {
    return elements.values();
  }

  @NotNull
  @Override
  public Set<Entry<String, ImmutableJsonElement>> entrySet() {
    return elements.entrySet();
  }

  /**
   * Adds a member, which is a name-value pair, to self. The name must be a String, but the value
   * can be an arbitrary JsonElement, thereby allowing you to build a full tree of JsonElements
   * rooted at this node.
   *
   * @param property name of the member.
   * @param value the member object.
   * @return the modified object.
   */
  public ImmutableJsonObject with(String property, JsonElement value) {
    JsonObject copy = object.deepCopy();
    copy.add(property, value);
    return new ImmutableJsonObject(copy);
  }

  /**
   * Convenience method to add a primitive member. The specified value is converted to a
   * JsonPrimitive of String.
   *
   * @param property name of the member.
   * @param value the string value associated with the member.
   * @return the modified object.
   */
  @SuppressWarnings({"unused", "RedundantSuppression"})
  public ImmutableJsonObject withProperty(String property, String value) {
    return with(property, value == null ? JsonNull.INSTANCE : new JsonPrimitive(value));
  }

  /**
   * Convenience method to add a primitive member. The specified value is converted to a
   * JsonPrimitive of Number.
   *
   * @param property name of the member.
   * @param value the number value associated with the member.
   * @return the modified object.
   */
  @SuppressWarnings({"unused", "RedundantSuppression"})
  public ImmutableJsonObject withProperty(String property, Number value) {
    return with(property, value == null ? JsonNull.INSTANCE : new JsonPrimitive(value));
  }

  /**
   * Convenience method to add a boolean member. The specified value is converted to a JsonPrimitive
   * of Boolean.
   *
   * @param property name of the member.
   * @param value the number value associated with the member.
   * @return the modified object.
   */
  @SuppressWarnings({"unused", "RedundantSuppression"})
  public ImmutableJsonObject withProperty(String property, Boolean value) {
    return with(property, value == null ? JsonNull.INSTANCE : new JsonPrimitive(value));
  }

  /**
   * Convenience method to add a char member. The specified value is converted to a JsonPrimitive of
   * Character.
   *
   * @param property name of the member.
   * @param value the number value associated with the member.
   * @return the modified object.
   */
  @SuppressWarnings({"unused", "RedundantSuppression"})
  public ImmutableJsonObject withProperty(String property, Character value) {
    return with(property, value == null ? JsonNull.INSTANCE : new JsonPrimitive(value));
  }

  @Override
  public int hashCode() {
    return elements.hashCode();
  }

  @Override
  public boolean equals(Object o) {
    return (o == this) || (o instanceof ImmutableJsonObject ijo && ijo.elements.equals(elements));
  }

  @Override
  public String toString() {
    return object.toString();
  }

  @Override
  public JsonObject getAsJsonObject() {
    return object.deepCopy();
  }

  @Override
  public JsonElement deepCopy() {
    return this.object.deepCopy();
  }

  @Override
  public boolean isObject() {
    return true;
  }
}
