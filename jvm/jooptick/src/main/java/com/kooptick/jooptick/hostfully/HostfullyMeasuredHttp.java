package com.kooptick.jooptick.hostfully;

import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonElement;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.worthworth.scaffold.common.error.RateLimitException;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class HostfullyMeasuredHttp implements HostfullyHttp {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final AtomicBoolean initialized = new AtomicBoolean();
  private final ConcurrentMap<HostfullyCredentials, AtomicInteger> queriesByCredentials;
  private final HostfullyHttp http;

  @Inject
  HostfullyMeasuredHttp(HostfullyHttp http) {
    this.http = http;
    queriesByCredentials = Maps.newConcurrentMap();
  }

  @SuppressWarnings({"unused", "RedundantSuppression"})
  public JsonElement get(String uri, HostfullyCredentials credentials) throws RateLimitException {
    init();
    queriesByCredentials.computeIfAbsent(credentials, c -> new AtomicInteger()).incrementAndGet();
    return http.get(uri, credentials);
  }

  private void init() {
    if (!initialized.compareAndSet(false, true)) {
      return;
    }
    Runtime.getRuntime()
        .addShutdownHook(
            new Thread(
                () -> {
                  logger.atInfo().log(
                      "total number of Hostfully HTTP requests made:  %s", queriesByCredentials);
                  // because JVM can sometimes exit to fast for the above message to make it out
                  // ...I think
                  System.out.flush();
                },
                "%s-shutdown-hook".formatted(this.getClass().getSimpleName())));
  }
}
