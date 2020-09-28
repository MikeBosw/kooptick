package com.kooptick.jooptick.common.json;

import com.google.gson.JsonObject;
import java.util.Optional;

public final class Json {
  public static Optional<String> getString(JsonObject object, String name) {
    if (!object.has(name)) {
      return Optional.empty();
    }
    if (object.get(name).isJsonNull()) {
      return Optional.empty();
    }
    return Optional.of(object.get(name).getAsString());
  }

  public static String toStringDeterministic(JsonObject object) {
    return object.toString();
  }
}
