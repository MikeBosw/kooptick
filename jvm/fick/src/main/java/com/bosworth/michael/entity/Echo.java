package com.bosworth.michael.entity;

import com.google.auto.value.AutoValue;
import com.google.gson.Gson;
import com.google.gson.TypeAdapter;

@AutoValue
public abstract class Echo {
  public static Echo create(String message) {
    return new AutoValue_Echo(message);
  }

  // make this AutoValue JSON-friendly
  public static TypeAdapter<Echo> typeAdapter(Gson gson) {
    return new AutoValue_Echo.GsonTypeAdapter(gson);
  }

  public abstract String message();
}
