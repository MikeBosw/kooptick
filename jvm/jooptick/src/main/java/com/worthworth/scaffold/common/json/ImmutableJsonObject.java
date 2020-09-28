package com.worthworth.scaffold.common.json;

import com.google.common.collect.ImmutableMap;
import com.google.gson.JsonElement;
import com.google.gson.JsonNull;
import com.google.gson.JsonObject;
import com.google.gson.JsonPrimitive;
import com.worthworth.scaffold.common.map.DefaultMap;
import java.util.Collection;
import java.util.Set;
import javax.validation.constraints.NotNull;

public final class ImmutableJsonObject extends ImmutableJsonElement
    implements DefaultMap<String, JsonElement> {

  private final ImmutableMap<String, JsonElement> elements;
  private final JsonObject object;

  ImmutableJsonObject(JsonObject object) {
    this.object = deepImmutableCopy(object);
    this.elements = ImmutableMap.copyOf(this.object.entrySet());
  }

  private JsonObject deepImmutableCopy(JsonObject object) {
    JsonObject result = new JsonObject();
    for (Entry<String, JsonElement> entry : object.entrySet()) {
      result.add(entry.getKey(), Json.toImmutable(entry.getValue()));
    }
    return result;
  }

  @Override
  public JsonElement deepCopy() {
    return this;
  }

  @Override
  public Set<String> keySet() {
    return elements.keySet();
  }

  @Override
  public Collection<JsonElement> values() {
    return elements.values();
  }

  @NotNull
  @Override
  public Set<Entry<String, JsonElement>> entrySet() {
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
  public boolean equals(Object o) {
    return (o == this)
        || (o instanceof ImmutableJsonObject ijo && ijo.elements.equals(elements))
        || (o instanceof JsonObject jo && jo.equals(this.object));
  }

  @Override
  public int hashCode() {
    return elements.hashCode();
  }

  @Override
  public String toString() {
    return object.toString();
  }

  @Override
  public boolean isJsonObject() {
    return true;
  }

  @Override
  public JsonObject getAsJsonObject() {
    return object.deepCopy();
  }
}
