package com.kooptick.jooptick.ignite.email;

import static com.kooptick.jooptick.ignite.email.Constants.MAX_EMAIL_WAIT;
import static com.kooptick.jooptick.ignite.email.Constants.TEMPORARY_OUTAGE;

import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.email.InvoiceEmail;
import com.kooptick.jooptick.entity.email.InvoiceEmailKooptianHistory;
import com.kooptick.jooptick.entity.email.KooptianEmailHistory;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.time.WallClock;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.SynchronousQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.function.Consumer;
import javax.inject.Inject;
import javax.inject.Singleton;
import javax.mail.internet.AddressException;

@Singleton
final class InvoiceEmailStateMachine {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final ConcurrentMap<InvoiceEmailRef, EmailOutcome> outcomeByEmailId;
  private final ExecutorService emailExecutor;
  private final InvoiceEmailSender invoiceEmailSender;
  private final EmailLimits limits;
  private final Ktdb ktdb;
  private final WallClock clock;

  @Inject
  InvoiceEmailStateMachine(
      InvoiceEmailSender invoiceEmailSender,
      Ktdb ktdb,
      WallClock clock,
      EmailLimits limits,
      Shutdown shutdown) {
    this.invoiceEmailSender = invoiceEmailSender;
    this.limits = limits;
    this.ktdb = ktdb;
    this.clock = clock;
    // same as Executors.newCachedThreadPool() except that we bound threads to 16
    emailExecutor =
        new ThreadPoolExecutor(
            0,
            16,
            60L,
            TimeUnit.SECONDS,
            new SynchronousQueue<>(),
            (r) -> new Thread(r, "email-imp-loop-" + System.currentTimeMillis()));
    outcomeByEmailId = Maps.newConcurrentMap();
    shutdown.addCeremony("shut down email-imp-loop service", emailExecutor::shutdownNow);
  }

  public void step(InvoiceEmailRef ref, Consumer<InvoiceEmailRef> onNeedsFurtherAttention) {
    logger.atInfo().log("iterating (if necessary) on email %s", ref.id());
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
              logger.atInfo().log("finished iterating on email %s", ref.id());
            });
  }

  private void step(
      Ktdb.DbOfKooptian db,
      InvoiceEmail email,
      KooptianEmailHistory history,
      Consumer<InvoiceEmailRef> onNeedsFurtherAttention) {
    EmailOutcome outcome =
        outcomeByEmailId.remove(new InvoiceEmailRef(email.id(), email.kooptian()));
    Instant now = clock.rightNow();
    if (outcome != null) {
      if (outcome.status() == EmailOutcome.Status.FAILURE) {
        logger.atInfo().log("updating email state to failed: %s", email.id());
        db.updateEmailState(
            email.update(
                e -> {
                  InvoiceEmail withAck = e.whenAckedByIgnite().isPresent() ? e : e.withAck(now);
                  return outcome.errorRemark().isPresent()
                      ? withAck.withError(now, outcome.errorRemark().get())
                      : withAck.withRejection(now, outcome.rejectionRemark().orElseThrow());
                }));
      } else {
        logger.atInfo().log("updating email state to succeeded: %s", email.id());
        db.updateEmailState(email.update(e -> e.withSuccess(now)));
      }
      return;
    }
    if (email.whenAckedByIgnite().isPresent()) {
      if (email.terminated() && email.whenRequested().isBefore(now.minus(MAX_EMAIL_WAIT))) {
        logger.atSevere().log("marking email failed; it's been over %s: %s", MAX_EMAIL_WAIT, email);
        db.updateEmailState(email.update((e) -> e.withError(now, TEMPORARY_OUTAGE)));
      } else {
        logger.atInfo().log("doing nothing with email because send hasn't completed: %s", email);
        // TODO: there needs to be a timeout here; we have a stuck email, invoice email i
        //   fe4c94b8-e8eb-4557-9b41-ca3b21984186
      }
      return;
    }
    InvoiceEmailRef ref = InvoiceEmailRef.from(email);
    EmailLimits.Rejection reject = limits.canAttempt(history.acks());
    if (reject.isPresent()) {
      logger.atWarning().log("rejecting email because %s: %s", reject.remarkLog(), email);
      outcomeByEmailId.put(ref, EmailOutcome.rejection(email, reject.remark()));
      return;
    }
    logger.atInfo().log("updating email state to acked: %s", email.id());
    db.updateEmailState(email.update(e -> e.withAck(now)));
    emailExecutor.submit(
        () -> {
          try {
            try {
              invoiceEmailSender.send(email);
              outcomeByEmailId.put(ref, EmailOutcome.success(email));
              logger.atInfo().log("sent email %s", email.id());
            } catch (AddressException e) {
              logger.atSevere().log(
                  "invoice can't be emailed due to invalid recipient address \"%s\": %s: %s",
                  email.recipient(), email, e);
              outcomeByEmailId.put(
                  ref, EmailOutcome.rejection(email, "The client's email address is invalid."));
            } catch (Exception e) {
              logger.atSevere().withCause(e).log("invoice email attempt failed: %s", email);
              outcomeByEmailId.put(ref, EmailOutcome.error(email, e.getMessage()));
            }
          } finally {
            onNeedsFurtherAttention.accept(ref);
          }
        });
  }
}
