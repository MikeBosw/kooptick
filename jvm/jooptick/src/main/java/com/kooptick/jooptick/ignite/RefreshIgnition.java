package com.kooptick.jooptick.ignite;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.integration.ImportRefresh.ImportRefreshRequest;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.kooptick.jooptick.integration.JooptickImportClient;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.inject.Inject;

final class RefreshIgnition {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final ExecutorService httpExecutor;
  private final JooptickImportClient jooptick;

  @Inject
  RefreshIgnition(JooptickImportClient jooptick) {
    this.jooptick = jooptick;
    httpExecutor = Executors.newCachedThreadPool();
  }

  public void launchJooptick(ImportRefreshRequest request) {
    httpExecutor.submit(
        () -> {
          ImportSuccess result;
          try {
            logger.atInfo().log("requesting refresh %s", request.requestId().string());
            result = jooptick.refresh(request);
          } catch (Exception e) {
            logger.atSevere().withCause(e).log("failed to start refresh %s", request.requestId());
            return;
          }
          if (result == ImportSuccess.SUCCESS) {
            logger.atInfo().log("refresh %s succeeded", request.requestId().string());
          } else {
            logger.atSevere().log("refresh %s failed: %s", request.requestId().string(), request);
          }
        });
  }
}
