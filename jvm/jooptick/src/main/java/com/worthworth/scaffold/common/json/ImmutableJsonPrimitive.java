package com.worthworth.scaffold.common.json;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.base.Objects;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonNull;
import com.google.gson.JsonObject;
import com.google.gson.JsonPrimitive;
import java.math.BigDecimal;
import java.math.BigInteger;

public class ImmutableJsonPrimitive extends ImmutableJsonElement {
  private final JsonElement primitive;

  public ImmutableJsonPrimitive(JsonElement primitive) {
    checkArgument(
        !(primitive instanceof JsonObject)
            && !(primitive instanceof JsonArray)
            && !(primitive instanceof ImmutableJsonObject)
            && !(primitive instanceof ImmutableJsonArray));
    this.primitive = primitive;
  }

  @Override
  public JsonElement deepCopy() {
    return primitive;
  }

  @Override
  public boolean isJsonArray() {
    return primitive.isJsonArray();
  }

  @Override
  public boolean isJsonObject() {
    return primitive.isJsonObject();
  }

  @Override
  public boolean isJsonPrimitive() {
    return primitive.isJsonPrimitive();
  }

  @Override
  public boolean isJsonNull() {
    return primitive.isJsonNull();
  }

  @Override
  public JsonObject getAsJsonObject() {
    return primitive.getAsJsonObject();
  }

  @Override
  public JsonArray getAsJsonArray() {
    return primitive.getAsJsonArray();
  }

  @Override
  public JsonPrimitive getAsJsonPrimitive() {
    return primitive.getAsJsonPrimitive();
  }

  @Override
  public JsonNull getAsJsonNull() {
    return primitive.getAsJsonNull();
  }

  @Override
  public boolean getAsBoolean() {
    return primitive.getAsBoolean();
  }

  @Override
  public Number getAsNumber() {
    return primitive.getAsNumber();
  }

  @Override
  public String getAsString() {
    return primitive.getAsString();
  }

  @Override
  public double getAsDouble() {
    return primitive.getAsDouble();
  }

  @Override
  public float getAsFloat() {
    return primitive.getAsFloat();
  }

  @Override
  public long getAsLong() {
    return primitive.getAsLong();
  }

  @Override
  public int getAsInt() {
    return primitive.getAsInt();
  }

  @Override
  public byte getAsByte() {
    return primitive.getAsByte();
  }

  @Override
  @Deprecated
  public char getAsCharacter() {
    return primitive.getAsCharacter();
  }

  @Override
  public BigDecimal getAsBigDecimal() {
    return primitive.getAsBigDecimal();
  }

  @Override
  public BigInteger getAsBigInteger() {
    return primitive.getAsBigInteger();
  }

  @Override
  public short getAsShort() {
    return primitive.getAsShort();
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
