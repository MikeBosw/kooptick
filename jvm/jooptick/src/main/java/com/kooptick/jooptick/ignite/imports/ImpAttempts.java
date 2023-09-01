package com.kooptick.jooptick.ignite.imports;

import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.kooptick.jooptick.entity.imp.ImpState;
import com.kooptick.jooptick.entity.imp.ImpStatus;
import com.kooptick.jooptick.entity.imp.ImpSuccess;

final class ImpAttempts {
  private ImpAttempts() {
    throw new UnsupportedOperationException();
  }

  static boolean isSecretlySuccessful(ImpAttempt attempt, ImpState impState) {
    // This could happen if JooptickImp completed and the only failure was in its response to us.

    // I am also now starting to see this happen for mysterious reasons where an ImpAttempt is
    // seemingly recreated directly after the old one has succeeded, then getting stuck.

    // Beware a source of confusion: note that ImpState != ImpAttempt.State. ImpState is the import
    // state as tracked and updated by the actual worker (in GCR) whereas ImpAttempt.State is the
    // state of the request/response communication as managed by Ignite and by the FE.
    return attempt.state().whenEnded().isEmpty()
        && impState
            .lastImpTermination()
            .map(i -> i.isAfter(attempt.state().whenRequested()))
            .orElse(false)
        && impState.status() == ImpStatus.TERMINATED
        && impState.successness() == ImpSuccess.SUCCESS;
  }
}
