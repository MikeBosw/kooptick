package com.loopathena.scaffold.common.json;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.google.inject.Singleton;

public class LegacyJsonModule extends AbstractModule {
  @Singleton
  @Provides
  Gson provideGson() {
    return new GsonBuilder()
        .registerTypeAdapterFactory(ZoneIdTypeAdapterFactory.create())
        .registerTypeAdapterFactory(InstantTypeAdapterFactory.create())
        .registerTypeAdapterFactory(LegacyOptionalTypeAdapterFactory.create())
        .registerTypeAdapterFactory(RecordTypeAdapterFactory.create())
        .registerTypeAdapterFactory(ImmutableJsonAdapterFactory.create())
        .registerTypeAdapterFactory(ImmutableCollectionAdapterFactory.create())
        .create();
  }
}
