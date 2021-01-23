package com.worthworth.scaffold.common.json;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.base.Objects;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;

public class ImmutableJsonPrimitive implements ImmutableJsonElement {
  private final JsonElement primitive;

  public ImmutableJsonPrimitive(JsonElement primitive) {
    checkArgument(!(primitive instanceof JsonObject) && !(primitive instanceof JsonArray));
    this.primitive = primitive;
  }

  @Override
  public JsonElement deepCopy() {
    return primitive;
  }

  @Override
  public boolean isPrimitive() {
    return true;
  }

  @Override
  public ImmutableJsonPrimitive getAsPrimitive() {
    return this;
  }

  @Override
  public int getAsInt() {
    return this.primitive.getAsInt();
  }

  @Override
  public String getAsString() {
    return this.primitive.getAsString();
  }

  @Override
  public Boolean getAsBoolean() {
    return this.primitive.getAsBoolean();
  }

  @Override
  public boolean isJsonNull() {
    return this.primitive.isJsonNull();
  }

  @Override
  public JsonObject getAsJsonObject() {
    throw new UnsupportedOperationException("Not a JSON object.");
  }

  @Override
  public JsonArray getAsJsonArray() {
    throw new UnsupportedOperationException("Not a JSON array.");
  }

  @Override
  public String toString() {
    return primitive.toString();
  }

  @Override
  public boolean equals(Object o) {
    if (this == o) {
      return true;
    }
    if (o == null || getClass() != o.getClass()) {
      return false;
    }
    ImmutableJsonPrimitive that = (ImmutableJsonPrimitive) o;
    return Objects.equal(primitive, that.primitive);
  }

  @Override
  public int hashCode() {
    return Objects.hashCode(primitive);
  }
}
