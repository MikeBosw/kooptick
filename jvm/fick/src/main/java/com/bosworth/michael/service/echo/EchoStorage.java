package com.bosworth.michael.service.echo;

import com.bosworth.michael.entity.Echo;
import com.google.common.collect.ImmutableList;

interface EchoStorage {
  void insert(Echo message);

  ImmutableList<Echo> getAll();
}
