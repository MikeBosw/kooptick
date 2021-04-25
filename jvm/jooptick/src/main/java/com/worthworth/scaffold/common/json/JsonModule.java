package com.worthworth.scaffold.common.json;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.google.inject.Singleton;

public class JsonModule extends AbstractModule {
  @Singleton
  @Provides
  Gson provideGson() {
    return new GsonBuilder()
        .registerTypeAdapterFactory(ZoneIdAdapterFactory.create())
        .registerTypeAdapterFactory(OptionalAdapterFactory.create())
        .registerTypeAdapterFactory(RecordTypeAdapterFactory.create())
        .registerTypeAdapterFactory(ImmutableJsonAdapterFactory.create())
        .registerTypeAdapterFactory(ImmutableCollectionAdapterFactory.create())
        .create();
  }
}
