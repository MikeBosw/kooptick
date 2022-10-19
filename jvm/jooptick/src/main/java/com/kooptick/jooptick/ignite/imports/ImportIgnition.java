package com.kooptick.jooptick.ignite.imports;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.kooptick.jooptick.entity.imp.ImpSuccess;
import com.kooptick.jooptick.imp.endpoint.client.JooptickHttpClient;
import com.kooptick.jooptick.imp.endpoint.entity.JooptickResponse;
import java.net.ConnectException;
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

  @Inject
  ImportIgnition(JooptickHttpClient jooptick) {
    this.jooptick = jooptick;
    httpExecutor = Executors.newCachedThreadPool();
  }

  public void launchJooptick(
      ImpAttempt.Request request,
      Instant timeout,
      BiConsumer<ImpAttempt.Request, Optional<ImpAttempt.Result>> onResult) {
    httpExecutor.submit(
        () -> {
          Optional<ImpAttempt.Result> result;
          try {
            logger.atInfo().log("requesting refresh %s", request.requestId().string());
            result = jooptick.refresh(request, timeout).map(JooptickResponse::result);
          } catch (ConnectException e) {
            result =
                Optional.of(
                    new ImpAttempt.Result(
                        ImpAttempt.Status.NOT_STARTED,
                        ImpAttempt.ServiceProblem.TEMPORARILY_UNAVAILABLE,
                        Optional.of(ImpSuccess.NON_SUCCESS)));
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
