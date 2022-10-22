package com.loopathena.scaffold.common.json;

import static com.google.common.truth.Truth.assertThat;

import com.google.common.collect.ImmutableList;
import com.google.common.truth.Truth;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ImmutableJsonTest {

  private static final TestRecordImmutable RECORD_IMMUTABLE =
      new TestRecordImmutable(
          ImmutableList.of(Json.parseImmutable("{}").getAsImmutableJsonObject()),
          Json.parseImmutable("[]").getAsImmutableJsonArray());
  private static final TestRecordMutable RECORD_MUTABLE =
      new TestRecordMutable(
          ImmutableList.of(JsonParser.parseString("{}").getAsJsonObject()),
          JsonParser.parseString("[]").getAsJsonArray());
  private Gson gson;

  @BeforeEach
  void setUp() {
    gson =
        new GsonBuilder()
            .registerTypeAdapterFactory(ImmutableJsonAdapterFactory.create())
            .registerTypeAdapterFactory(ImmutableCollectionAdapterFactory.create())
            .create();
  }

  @Test
  void serialize_deserialize__withImmutableJsonObject__success() {
    TestRecordImmutable expected = RECORD_IMMUTABLE;

    TestRecordImmutable result = gson.fromJson(gson.toJson(expected), TestRecordImmutable.class);

    assertThat(result).isEqualTo(expected);
  }

  @Test
  void serialize_deserialize__immutableJsonObjectWithVanillaSyntax__success() {
    ImmutableJsonObject expected = new ImmutableJsonObject(JsonParser.parseString("""
{"a": [1]}
""").getAsJsonObject());

    ImmutableJsonObject result = gson.fromJson(gson.toJson(expected), ImmutableJsonObject.class);

    Truth.assertThat(result).isEqualTo(expected);
    Truth.assertThat(result.get("a")).isEqualTo(new ImmutableJsonArray(JsonParser.parseString("[1]").getAsJsonArray()));
  }

  @Test
  void serialize_deserialize__withMutableJsonObject__success() {
    TestRecordMutable expected = RECORD_MUTABLE;

    TestRecordMutable result = gson.fromJson(gson.toJson(expected), TestRecordMutable.class);

    assertThat(result).isEqualTo(expected);
  }

  record TestRecordImmutable(ImmutableList<ImmutableJsonObject> items, ImmutableJsonArray friend) {}

  record TestRecordMutable(ImmutableList<JsonObject> items, JsonArray friend) {}
}
