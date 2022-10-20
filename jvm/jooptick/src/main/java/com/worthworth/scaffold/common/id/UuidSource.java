package com.worthworth.scaffold.common.id;

import java.util.UUID;

public interface UuidSource {
  /** Returns a newly generated UUID. */
  UUID uuid();
}
