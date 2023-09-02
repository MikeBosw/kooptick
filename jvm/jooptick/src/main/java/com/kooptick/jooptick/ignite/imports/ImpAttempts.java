package com.kooptick.jooptick.ignite.imports;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.google.common.flogger.StackSize;
import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.kooptick.jooptick.entity.imp.ImpState;
import com.kooptick.jooptick.entity.imp.ImpStatus;
import com.kooptick.jooptick.entity.imp.ImpSuccess;
import java.util.concurrent.TimeUnit;

final class ImpAttempts {
  private static final FluentLogger logger = forEnclosingClass();

  private ImpAttempts() {
    throw new UnsupportedOperationException();
  }

  static boolean isSecretlySuccessful(ImpAttempt attempt, ImpState impState) {
    // This could happen if JooptickImp completed and the only failure was in its response to us.

    // I am also now starting to see this happen for mysterious reasons where an ImpAttempt is
    // seemingly reset directly after having succeeded, then getting stuck and preventing the
    // Kooptian from refreshing manually until Ignite restarts.

    // Beware a source of confusion: ImpState != ImpAttempt.State. ImpState is the import state as
    // tracked and updated by the actual worker (in GCR) whereas ImpAttempt.State is the
    // request / response state for communication between Ignite and the FE.
    boolean isSecretlySuccessful =
        attempt.state().whenEnded().isEmpty()
            && impState
                .lastImpTermination()
                .map(i -> i.isAfter(attempt.state().whenRequested()))
                .orElse(false)
            && impState.status() == ImpStatus.TERMINATED
            && impState.successness() == ImpSuccess.SUCCESS;
    if (isSecretlySuccessful) {
      logger.atWarning().withStackTrace(StackSize.SMALL).atMostEvery(15, TimeUnit.SECONDS).log(
          "ImpAttempt appears to have succeeded despite being marked incomplete: \n%s\n%s",
          attempt.state(), impState);
    }
    return isSecretlySuccessful;
  }
}
