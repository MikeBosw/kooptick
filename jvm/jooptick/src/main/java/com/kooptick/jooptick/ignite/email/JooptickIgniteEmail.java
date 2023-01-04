package com.kooptick.jooptick.ignite.email;

import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.kooptick.jooptick.ignite.email.Constants.MAX_EMAIL_WAIT;
import static com.kooptick.jooptick.ignite.email.Constants.TEMPORARY_OUTAGE;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.email.InvoiceEmail;
import com.kooptick.jooptick.entity.email.InvoiceEmailKooptianHistory;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.email.EmailMonitor;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.time.WallClock;
import java.time.Duration;
import java.util.concurrent.BlockingDeque;
import java.util.concurrent.LinkedBlockingDeque;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class JooptickIgniteEmail {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final ScheduledExecutorService mutator;
  private final ScheduledExecutorService requestPollExecutor;
  private final BlockingDeque<InvoiceEmailRef> inNeedOfAttention;
  private final InvoiceEmailStateMachine stateMachine;
  private final Ktdb ktdb;
  private final WallClock clock;
  private final Shutdown shutdown;
  private final EmailMonitor monitor;
  private volatile boolean initialized;

  @Inject
  JooptickIgniteEmail(
      InvoiceEmailStateMachine stateMachine,
      Ktdb ktdb,
      WallClock clock,
      Shutdown shutdown,
      EmailMonitor monitor) {
    this.stateMachine = stateMachine;
    this.ktdb = ktdb;
    this.clock = clock;
    this.shutdown = shutdown;
    this.monitor = monitor;
    mutator = Threads.newSingleThreadScheduledExecutor("email-ignite-loop", shutdown);
    requestPollExecutor = Threads.newSingleThreadScheduledExecutor("email-request-poll", shutdown);
    inNeedOfAttention = new LinkedBlockingDeque<>(20000);
  }

  public void start() {
    init();
    mutator.submit(this::runEmailServiceForever);
    requestPollExecutor.scheduleWithFixedDelay(this::pollForEmailRequests, 10, 5, TimeUnit.SECONDS);
    monitor.start();
    logger.atInfo().log("started email service");
  }

  private void runEmailServiceForever() {
    if (!initialized) {
      logger.atSevere().log("somehow called runEmailServiceForever before init, will shut down");
      shutdown.initiate();
    }
    while (true) {
      try {
        InvoiceEmailRef ref = inNeedOfAttention.take();
        try {
          stateMachine.step(
              ref,
              e -> {
                logger.atInfo().log("re-enqueuing email for attention: %s", e);
                inNeedOfAttention.add(new InvoiceEmailRef(e.id(), e.kooptian()));
              });
        } catch (Exception e) {
          logger.atSevere().withCause(e).log("failed to attend to email; pausing for 10s: %s", ref);
          // This wait is the exception, not the rule. It's not a busy-wait problem.
          //noinspection BusyWait
          Thread.sleep(Duration.ofSeconds(10).toMillis());
        }
      } catch (InterruptedException e) {
        logger.atInfo().log("email service loop exiting due to interrupt");
        Thread.currentThread().interrupt();
        break;
      }
    }
  }

  /** The *only* place where we modify email state in the database outside the mutator thread. */
  private void init() {
    ImmutableList<InvoiceEmailKooptianHistory> emailsBeforePurge = ktdb.getEmailsUnterminated();
    // anything older than 10 minutes indicates some sort of outage and could cause confusion if
    // worked on. mark those attempts as failed. if we ever make email distributed, we will need
    // deadlines for attempts that got started but didn't finish.
    ImmutableList<InvoiceEmail.Update> purges =
        emailsBeforePurge.stream()
            .map(InvoiceEmailKooptianHistory::email)
            .filter(e -> e.whenRequested().isBefore(clock.rightNow().minus(MAX_EMAIL_WAIT)))
            .map(
                e ->
                    e.update(
                        (from) ->
                            (from.whenAckedByIgnite().isPresent()
                                    ? from
                                    : from.withAck(clock.rightNow()))
                                .withRejection(clock.rightNow(), TEMPORARY_OUTAGE)))
            .collect(toImmutableList());
    ktdb.updateEmails(purges);
    initialized = true;
    // NB: assumes we are running exactly one instance of JooptickIgniteEmail in the whole system.
    logger.atInfo().log("init is complete; will now service email requests");
  }

  private void pollForEmailRequests() {
    if (!initialized) {
      logger.atInfo().atMostEvery(2, TimeUnit.MINUTES).log("waiting for init to complete");
      Threads.sleepInterruptibly(Duration.ofSeconds(3));
      if (!initialized) {
        logger.atInfo().atMostEvery(2, TimeUnit.MINUTES).log("waiting for init to complete");
        return;
      }
    }
    try {
      ImmutableList<InvoiceEmailKooptianHistory> emails = ktdb.getEmailsUnterminated();
      logger.atInfo().atMostEvery(1, TimeUnit.HOURS).log(
          emails.isEmpty()
              ? "no emails are pending work"
              : ("%s emails are pending work".formatted(emails.size())));
      emails.stream()
          .filter(e -> e.history().kooptian().enabled())
          .filter(
              e ->
                  e.email().whenAckedByIgnite().isEmpty()
                      || e.email().whenRequested().isBefore(clock.rightNow().minus(MAX_EMAIL_WAIT)))
          .map(InvoiceEmailKooptianHistory::email)
          .forEach(
              e -> {
                logger.atInfo().log("enqueuing email for attention: %s", e);
                inNeedOfAttention.add(new InvoiceEmailRef(e.id(), e.kooptian()));
              });
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("error polling for new email requests, waiting 15s");
      Threads.sleepInterruptibly(Duration.ofSeconds(15));
    }
  }
}
