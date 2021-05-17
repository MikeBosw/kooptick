package com.kooptick.jooptick.ignite;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.integration.ImportAttempt;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.kooptick.jooptick.integration.endpoint.client.JooptickHttpClient;
import java.net.ConnectException;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.BiConsumer;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class AttemptIgnition {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final ExecutorService httpExecutor;
  private final JooptickHttpClient jooptick;

  @Inject
  AttemptIgnition(JooptickHttpClient jooptick) {
    this.jooptick = jooptick;
    httpExecutor = Executors.newCachedThreadPool();
  }

  public void launchJooptick(
      ImportAttempt.Request request,
      Instant timeout,
      BiConsumer<ImportAttempt.Request, Optional<ImportAttempt.Result>> onResult) {
    httpExecutor.submit(
        () -> {
          Optional<ImportAttempt.Result> result;
          try {
            logger.atInfo().log("requesting refresh %s", request.requestId().string());
            result = jooptick.refresh(request, timeout);
          } catch (ConnectException e) {
            result =
                Optional.of(
                    new ImportAttempt.Result(
                        ImportAttempt.Status.NOT_STARTED,
                        ImportAttempt.ServiceProblem.TEMPORARILY_UNAVAILABLE,
                        Optional.of(ImportSuccess.NON_SUCCESS)));
          } catch (Exception e) {
            logger.atSevere().withCause(e).log("failed to start refresh %s", request.requestId());
            onResult.accept(request, Optional.empty());
            return;
          }
          if (result.isEmpty()) {
            logger.atSevere().log("failed to start refresh %s", request.requestId());
          }
          onResult.accept(request, result);
        });
  }
}
