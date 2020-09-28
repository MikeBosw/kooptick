package com.worthworth.scaffold.common.json;

import com.google.gson.JsonElement;

public abstract class ImmutableJsonElement extends JsonElement {
  @SuppressWarnings({"unused", "RedundantSuppression"})
  public ImmutableJsonObject getAsImmutableJsonObject() {
    return Json.toImmutable(this.getAsJsonObject());
  }

  @SuppressWarnings({"unused", "RedundantSuppression"})
  public ImmutableJsonArray getAsImmutableJsonArray() {
    return Json.toImmutable(this.getAsJsonArray());
  }
}
