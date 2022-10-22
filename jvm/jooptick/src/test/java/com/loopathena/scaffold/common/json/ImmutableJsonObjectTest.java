package com.loopathena.scaffold.common.json;

import static com.google.common.truth.Truth.assertThat;

import com.google.gson.Gson;
import com.google.gson.JsonElement;
import com.google.inject.Guice;
import org.junit.jupiter.api.Test;

class ImmutableJsonObjectTest {
  @Test
  void test_toString_manyProperties_propertiesAreSorted() {
    Gson gson = Guice.createInjector(new JsonModule()).getInstance(Gson.class);
    JsonElement json =
        gson.fromJson(
            """
        {
          "b": 3,
          "a": 5,
          "d": 6,
          "e": false,
          "z": 1,
          "j": {
            "w": [1, 5, 2, 3, 4],
            "q": "lol",
            "a": null
          }
        }
        """,
            JsonElement.class);
    String result = Json.toImmutable(json).toString();
    assertThat(result)
        .isEqualTo(
            """
        {"a":5,"b":3,"d":6,"e":false,"j":{"a":null,"q":"lol","w":[1,5,2,3,4]},"z":1}
        """
                .trim());
  }
}
