package com.worthworth.scaffold.common.json;

import com.google.common.collect.ImmutableList;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;
import com.kooptick.jooptick.entity.hostfully.HostfullyPropertyId;
import org.junit.jupiter.api.Test;

class ImmutableCollectionAdapterFactoryTest {

  @Test
  void something_test() {
    Foo foo = new Foo(ImmutableList.of(new HostfullyProperty(new HostfullyPropertyId("asd"))));

    Gson gson =
        new GsonBuilder()
            .registerTypeAdapterFactory(ImmutableJsonAdapterFactory.create())
            .registerTypeAdapterFactory(ImmutableCollectionAdapterFactory.create())
            .create();

    gson.toJson(foo);
  }

  record Foo(ImmutableList<HostfullyProperty> items) {}
}
