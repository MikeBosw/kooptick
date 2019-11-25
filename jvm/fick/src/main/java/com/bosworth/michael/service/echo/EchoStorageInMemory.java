package com.bosworth.michael.service.echo;

import com.bosworth.michael.entity.Echo;
import com.google.common.collect.ImmutableList;
import com.google.inject.Singleton;
import java.util.concurrent.ConcurrentLinkedQueue;

@Singleton
final class EchoStorageInMemory implements EchoStorage {

  private final ConcurrentLinkedQueue<Echo> history;

  EchoStorageInMemory() {
    this.history = new ConcurrentLinkedQueue<>();
  }

  @Override
  public void insert(Echo message) {
    history.add(message);
  }

  @Override
  public ImmutableList<Echo> getAll() {
    return ImmutableList.copyOf(history).reverse();
  }
}
