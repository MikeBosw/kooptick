package com.kooptick.jooptick.demo;

import static com.google.common.base.Preconditions.checkState;
import static java.nio.charset.StandardCharsets.UTF_8;

import com.google.common.collect.ImmutableSet;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonPrimitive;
import java.util.UUID;

final class JsonObjectAnonymizer {
  /** Generates a fake id. Always returns the same fake id for the given real id. */
  UUID fakeId(UUID realId) {
    UUID fakeId = UUID.nameUUIDFromBytes((STR."!\{realId.toString()}").getBytes(UTF_8));
    checkState(!fakeId.equals(realId), STR."fake id of \{realId} is same as real id");
    return fakeId;
  }

  /**
   * Modifies the given object in-place such that the given fields, if present, are replaced with
   * fake numbers.
   */
  public void anonymizeNumbers(JsonObject blob, String... keys) {
    for (String key : keys) {
      if (!blob.has(key)) {
        continue;
      }
      JsonElement maybe = blob.get(key);
      if (maybe.isJsonNull()) {
        continue;
      }
      Number number = maybe.getAsNumber();
      final var realId = UUID.nameUUIDFromBytes(number.toString().getBytes(UTF_8));
      int seed = Math.abs(fakeId(realId).toString().hashCode());
      if (number.doubleValue() == Math.round(number.doubleValue())) {
        int sign = number.doubleValue() < 0 ? -1 : 1;
        blob.addProperty(key, sign * seed);
      } else {
        blob.addProperty(key, ((double) seed) / number.doubleValue());
      }
      blob.addProperty(key, seed);
    }
  }

  /**
   * Modifies the given object in-place such that the given fields, if present, are replaced with
   * fake UUIDs.
   */
  public void anonymizeIds(JsonObject blob, String... keys) {
    for (String key : keys) {
      if (!blob.has(key)) {
        continue;
      }
      UUID realId;
      {
        JsonElement maybe = blob.get(key);
        if (maybe.isJsonNull()) {
          continue;
        }
        String value = maybe.getAsString();
        if (isUuid(value)) {
          realId = UUID.fromString(value);
        } else {
          realId = UUID.nameUUIDFromBytes(value.getBytes(UTF_8));
        }
      }
      blob.addProperty(key, fakeId(realId).toString());
    }
  }

  record ExceptFields(ImmutableSet<String> keys) implements Except {}

  record ExceptFieldsLike(String regex) implements Except {}

  sealed interface Except {}

  JsonObject anonymizeNonNumericFields(JsonObject object, Except... excepts) {
    outer:
    for (var entry : object.entrySet()) {
      for (Except except : excepts) {
        switch (except) {
          case ExceptFields keys -> {
            if (keys.keys().contains(entry.getKey())) {
              continue outer;
            }
          }
          case ExceptFieldsLike like -> {
            if (entry.getKey().matches(like.regex)) {
              continue outer;
            }
          }
        }
      }
      var value = entry.getValue();
      if (value.isJsonNull()) {
        continue;
      }
      if (value.isJsonArray()) {
        entry.setValue(anonymizeNonNumericFields(value.getAsJsonArray(), excepts));
      } else if (value.isJsonObject()) {
        entry.setValue(anonymizeNonNumericFields(value.getAsJsonObject(), excepts));
      } else {
        entry.setValue(anonymizeField(value.getAsJsonPrimitive()));
      }
    }
    return object.getAsJsonObject();
  }

  private JsonArray anonymizeNonNumericFields(JsonArray array, Except... excepts) {
    final var result = new JsonArray(array.size());
    array.asList().stream().map(e -> anonymizeField(e, excepts)).forEach(result::add);
    return result;
  }

  private JsonElement anonymizeField(JsonElement e, Except... excepts) {
    if (e.isJsonNull()) {
      return e;
    }
    if (e.isJsonArray()) {
      return anonymizeNonNumericFields(e.getAsJsonArray(), excepts);
    }
    if (e.isJsonObject()) {
      return anonymizeNonNumericFields(e.getAsJsonObject(), excepts);
    }
    return anonymizeField(e.getAsJsonPrimitive());
  }

  private JsonElement anonymizeField(JsonPrimitive primitive) {
    if (primitive.isNumber() || primitive.isBoolean()) {
      return primitive;
    }
    String string = primitive.getAsString();
    if (string.strip().isBlank()) {
      return primitive;
    }
    if (string.length() >= 512) {
      return new JsonPrimitive("...");
    }
    if (isDateTime(string)) {
      return primitive;
    }
    if (isUuid(string)) {
      return new JsonPrimitive(fakeId(UUID.fromString(string)).toString());
    }
    if (isNumeric(string)) {
      return primitive;
    }
    return new JsonPrimitive(fakeId(UUID.nameUUIDFromBytes(string.getBytes(UTF_8))).toString());
  }

  private boolean isDateTime(String string) {
    return string.matches("\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}([.,]\\d{3})?Z?")
        || string.matches("\\d{4}-\\d{2}-\\d{2}( \\d{2}:\\d{2})?");
  }

  private static boolean isNumeric(String string) {
    return string.replaceAll("[$. ,]", "").matches("\\d+");
  }

  private static boolean isUuid(String string) {
    return string.matches(
        "\\p{XDigit}{8}-\\p{XDigit}{4}-\\p{XDigit}{4}-\\p{XDigit}{4}-\\p{XDigit}{12}");
  }

  static ExceptFields except(String... keys) {
    return new ExceptFields(ImmutableSet.copyOf(keys));
  }

  @SuppressWarnings("unused")
  static ExceptFieldsLike exceptLike(String regex) {
    return new ExceptFieldsLike(regex);
  }
}
