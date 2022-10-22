package com.loopathena.scaffold.common.id;

import com.google.inject.Singleton;
import java.util.UUID;

@Singleton
final class IdGeneratorImpl implements IdGenerator {
  @Override
  public String generate() {
    return UUID.randomUUID().toString();
  }
}
