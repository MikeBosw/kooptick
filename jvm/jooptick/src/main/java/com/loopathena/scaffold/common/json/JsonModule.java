package com.loopathena.scaffold.common.json;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.TypeAdapterFactory;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.google.inject.Singleton;
import com.google.inject.multibindings.Multibinder;
import java.util.Set;

public class JsonModule extends AbstractModule {
  @Override
  protected void configure() {
    var binder = Multibinder.newSetBinder(binder(), TypeAdapterFactory.class);
    binder.addBinding().toInstance(ZoneIdTypeAdapterFactory.create());
    binder.addBinding().toInstance(InstantTypeAdapterFactory.create());
    binder.addBinding().toInstance(OptionalTypeAdapterFactory.create());
    binder.addBinding().toInstance(RecordTypeAdapterFactory.create());
    binder.addBinding().toInstance(ImmutableJsonAdapterFactory.create());
    binder.addBinding().toInstance(ImmutableCollectionAdapterFactory.create());
  }

  @Singleton
  @Provides
  Gson provideGson(Set<TypeAdapterFactory> typeAdapterFactories) {
    GsonBuilder builder = new GsonBuilder();
    typeAdapterFactories.forEach(builder::registerTypeAdapterFactory);
    return builder.serializeNulls().create();
  }
}
