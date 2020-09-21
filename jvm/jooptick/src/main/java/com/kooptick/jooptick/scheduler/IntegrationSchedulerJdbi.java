package com.kooptick.jooptick.scheduler;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Echo;
import javax.inject.Singleton;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.qualifier.QualifiedType;
import org.jdbi.v3.json.Json;

@Singleton
final class IntegrationSchedulerJdbi {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final Jdbi jdbi;

  IntegrationSchedulerJdbi(Jdbi jdbi) {
    this.jdbi = jdbi;
  }

  public void start() {
    logger.atInfo().log("starting integration scheduler");
    jdbi.withHandle(
        handle ->
            handle
                .createQuery("SELECT blob FROM echo ORDER BY created DESC")
                .mapTo(QualifiedType.of(Echo.class).with(Json.class))
                .collect(toImmutableList()));
  }
}
