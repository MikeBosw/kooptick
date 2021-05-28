package com.kooptick.jooptick.ignite.email;

import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.email.InvoiceEmail;
import com.kooptick.jooptick.entity.email.InvoiceEmailKooptianHistory;
import com.kooptick.jooptick.entity.email.KooptianEmailHistory;
import com.kooptick.jooptick.ktdb.Ktdb;
import java.util.Optional;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.SynchronousQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.function.Consumer;

final class EmailStateMachine {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final ConcurrentMap<InvoiceEmailRef, EmailOutcome> outcomeByEmailId;
  private final ExecutorService emailExecutor;
  private final Ktdb ktdb;

  EmailStateMachine(Ktdb ktdb) {
    this.ktdb =
        ktdb; // this is the same as Executors.newCachedThreadPool() except that we bound threads to
    // 16
    emailExecutor =
        new ThreadPoolExecutor(
            0,
            16,
            60L,
            TimeUnit.SECONDS,
            new SynchronousQueue<>(),
            (r) -> new Thread(r, "email-imp-loop-" + System.currentTimeMillis()));
    outcomeByEmailId = Maps.newConcurrentMap();
  }

  public void step(InvoiceEmailRef ref, Consumer<InvoiceEmailRef> onNeedsFurtherAttention) {
    ktdb.useWriteLock(ref.kooptian())
        .run(
            db -> {
              Optional<InvoiceEmailKooptianHistory> emailMaybe = db.getInvoiceEmail(ref.id());
              if (emailMaybe.isEmpty()) {
                logger.atInfo().log("ignoring invoice email %s because it was deleted");
                return;
              }
              KooptianEmailHistory history = emailMaybe.get().history();
              InvoiceEmail email = emailMaybe.get().email();
              step(db, email, history, onNeedsFurtherAttention);
            });
  }

  private void step(
      Ktdb.DbOfKooptian db,
      InvoiceEmail email,
      KooptianEmailHistory history,
      Consumer<InvoiceEmailRef> onNeedsFurtherAttention) {
    // TODO: actually do stuff with the email
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  public void stop() {
    emailExecutor.shutdownNow();
  }
}
