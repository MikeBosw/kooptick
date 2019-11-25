package com.kooptick.fick.service.echo;

import com.kooptick.fick.entity.Echo;
import com.google.common.collect.ImmutableList;

interface EchoStorage {
  void insert(Echo message);

  ImmutableList<Echo> getAll();
}
