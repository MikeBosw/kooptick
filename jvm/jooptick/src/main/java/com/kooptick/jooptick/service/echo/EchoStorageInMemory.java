package com.kooptick.jooptick.service.echo;

import com.google.common.collect.ImmutableList;
import com.google.inject.Singleton;
import com.worthworth.scaffold.entity.Echo;
import java.util.concurrent.ConcurrentLinkedQueue;

@Singleton
final class EchoStorageInMemory implements EchoStorage {

  private final ConcurrentLinkedQueue<Echo> history;

  EchoStorageInMemory() {
    this.history = new ConcurrentLinkedQueue<>();
  }

  @Override
  public void insert(Echo message) {
    if (history.size() > 100 || message.message().length() > 1000) {
      return;
    }
    history.add(message);
  }

  @Override
  public ImmutableList<Echo> getAll() {
    return ImmutableList.copyOf(history).reverse();
  }
}
