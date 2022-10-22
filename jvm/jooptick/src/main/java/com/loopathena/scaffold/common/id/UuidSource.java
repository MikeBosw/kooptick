package com.loopathena.scaffold.common.id;

import java.util.UUID;

public interface UuidSource {
  /** Returns a newly generated UUID. */
  UUID uuid();
}
