package com.bosworth.michael.service.echo;

import com.bosworth.michael.entity.Echo;
import com.google.common.collect.ImmutableList;
import com.google.inject.Singleton;
import javax.inject.Inject;

@Singleton
public final class EchoService {
  private final EchoStorage storage;

  @Inject
  EchoService(EchoStorage storage) {
    this.storage = storage;
  }

  public Echo echo(Echo message) {
    storage.insert(message);
    return message;
  }

  public ImmutableList<Echo> history() {
    return storage.getAll();
  }
}
