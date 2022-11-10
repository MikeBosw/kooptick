package com.loopathena.scaffold.common.thread.testing;

import com.loopathena.scaffold.common.thread.Sleeper;
import java.time.Duration;
import javax.inject.Singleton;

@Singleton
public final class FakeSleeper implements Sleeper {
  @Override
  public void sleep(Duration duration) throws InterruptedException {}
}
