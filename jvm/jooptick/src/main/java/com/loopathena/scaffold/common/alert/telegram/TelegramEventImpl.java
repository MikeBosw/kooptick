package com.loopathena.scaffold.common.alert.telegram;

import com.google.gson.Gson;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import com.loopathena.scaffold.common.json.Json;

/** Package-private implementation details of {@link TelegramEvent} */
class TelegramEventImpl<T> implements TelegramBlobImpl<T> {
  private final ImmutableJsonObject blob;
  private final Gson gson;
  private final Class<T> type;

  @SuppressWarnings("unchecked")
  TelegramEventImpl(T event, Gson gson) {
    this.type = (Class<T>) event.getClass();
    this.blob = toImmutable(event, gson);
    this.gson = gson;
  }

  public static ImmutableJsonObject toImmutable(Object blob, Gson gson) {
    return Json.parseImmutable(gson.toJson(blob)).getAsImmutableJsonObject();
  }

  @Override
  public String toString() {
    return blob.toString();
  }

  public String toStringPretty() {
    return Json.pretty(blob);
  }

  @Override
  public Class<T> type() {
    return type;
  }

  public Gson gson() {
    return gson;
  }

  public ImmutableJsonObject blob() {
    return blob;
  }
}
