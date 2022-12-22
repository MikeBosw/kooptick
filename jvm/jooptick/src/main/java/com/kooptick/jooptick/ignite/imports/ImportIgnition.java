package com.kooptick.jooptick.ignite.imports;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.kooptick.jooptick.entity.imp.ImpSuccess;
import com.kooptick.jooptick.imp.endpoint.client.JooptickHttpClient;
import com.loopathena.scaffold.common.thread.Backoff;
import com.loopathena.scaffold.common.thread.BackoffStrategies;
import com.loopathena.scaffold.common.thread.Backoffs;
import com.loopathena.scaffold.common.thread.Retries;
import java.net.ConnectException;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.BiConsumer;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class ImportIgnition {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final ExecutorService httpExecutor;
  private final JooptickHttpClient jooptick;
  private final Backoff backoff;

  @Inject
  ImportIgnition(JooptickHttpClient jooptick, Backoffs backoffs) {
    this.jooptick = jooptick;
    this.backoff =
        backoffs.create(
            BackoffStrategies.quadratic().withMinOnError(Duration.ofSeconds(10)), logger);
    httpExecutor = Executors.newCachedThreadPool();
  }

  public void launchJooptick(
      ImpAttempt.Request request,
      Instant timeout,
      BiConsumer<ImpAttempt.Request, Optional<ImpAttempt.Result>> onResult) {
    class ConnectRuntimeException extends RuntimeException {
      private ConnectRuntimeException(Throwable cause) {
        super(cause);
      }
    }
    httpExecutor.submit(
        () -> {
          Optional<ImpAttempt.Result> result;
          try {
            logger.atInfo().log("requesting refresh %s", request.requestId().string());
            result =
                backoff
                    .ifFailsDoThrow()
                    .throwingInterrupt()
                    .awaitAndTry(
                        Retries.of(2),
                        () -> {
                          try {
                            return jooptick.refresh(request, timeout).result();
                          } catch (ConnectException e) {
                            throw new ConnectRuntimeException(e);
                          }
                        })
                    .result();
          } catch (ConnectRuntimeException e) {
            logger.atSevere().withCause(e).log(
                "got error response when trying to start/resume refresh %s", request.requestId());
            result =
                Optional.of(
                    new ImpAttempt.Result(
                        ImpAttempt.Status.NOT_STARTED,
                        ImpAttempt.ServiceProblem.TEMPORARILY_UNAVAILABLE,
                        Optional.of(ImpSuccess.NON_SUCCESS)));
          } catch (InterruptedException | RuntimeException e) {
            Thread.currentThread().interrupt();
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
