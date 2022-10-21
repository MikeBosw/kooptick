package com.kooptick.jooptick.ktdb;

import java.util.function.Function;

public interface WithWriteLock {
  <T> T run(Function<Ktdb.DbOfKooptian, T> command);
}
