package com.kooptick.jooptick.common.json;

import com.google.gson.JsonObject;
import java.util.Optional;

public final class Json {

  public static String getString(JsonObject object, String name, String fallback) {
    return getString(object, name).orElse(fallback);
  }

  public static Optional<String> getString(JsonObject object, String name) {
    if (!object.has(name)) {
      return Optional.empty();
    }
    if (object.get(name).isJsonNull()) {
      return Optional.empty();
    }
    return Optional.of(object.get(name).getAsString());
  }
}
