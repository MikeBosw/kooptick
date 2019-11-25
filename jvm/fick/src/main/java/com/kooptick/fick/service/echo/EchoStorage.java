package com.kooptick.fick.service.echo;

import com.google.common.collect.ImmutableList;
import com.kooptick.fick.entity.Echo;

interface EchoStorage {
  void insert(Echo message);

  ImmutableList<Echo> getAll();
}
