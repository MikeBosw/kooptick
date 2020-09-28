package com.kooptick.jooptick.service.echo;

import com.google.common.collect.ImmutableList;
import com.worthworth.scaffold.entity.Echo;

interface EchoStorage {
  void insert(Echo message);

  ImmutableList<Echo> getAll();
}
