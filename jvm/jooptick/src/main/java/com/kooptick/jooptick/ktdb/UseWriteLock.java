package com.kooptick.jooptick.ktdb;

import java.util.function.Consumer;

public interface UseWriteLock {
  void run(Consumer<Ktdb.DbOfKooptian> command);
}
