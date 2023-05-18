package com.loopathena.scaffold.common.email;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.base.Throwables;
import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.ignite.email.constants.EmailConstants;
import com.loopathena.scaffold.common.alert.AlertSender;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Threads;
import java.io.UnsupportedEncodingException;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;
import javax.inject.Singleton;
import javax.mail.Flags;
import javax.mail.Message;
import javax.mail.MessagingException;
import javax.mail.internet.InternetAddress;

@Singleton
public final class EmailMonitor {
  private static final FluentLogger logger = forEnclosingClass();
  private final EmailSender emailSender;
  private final EmailConfig emailConfig;
  private final ScheduledExecutorService testEmailExecutor;
  private final AlertSender alerter;
  private final AtomicReference<Status> lastStatus = new AtomicReference<>(Status.TBD);

  @Inject
  EmailMonitor(
      EmailSender emailSender, EmailConfig emailConfig, Shutdown shutdown, AlertSender alerter) {
    testEmailExecutor = Threads.newSingleThreadScheduledExecutor("email-test-loop", shutdown);
    this.emailSender = emailSender;
    this.emailConfig = emailConfig;
    this.alerter = alerter;
  }

  public void start() {
    testEmailExecutor.scheduleWithFixedDelay(this::runEmailTestNoThrow, 1, 15, TimeUnit.MINUTES);
  }

  private void runEmailTestNoThrow() {
    try {
      this.runEmailTest();
    } catch (Exception e) {
      if (Threads.isInterruption(e)) {
        Thread.currentThread().interrupt();
        testEmailExecutor.shutdownNow();
      } else {
        logger.atSevere().withCause(e).log("failed to run email service test");
      }
    }
  }

  private void runEmailTest() {
    InternetAddress actor;
    try {
      actor = new InternetAddress(emailConfig.username(), EmailConstants.EMAIL_HANDLE);
    } catch (UnsupportedEncodingException e) {
      handleError("Invalid email config. Username not an email address.", emailConfig.toString());
      return;
    }
    try {
      Email email =
          EmailBuilder.builder()
              .from(actor)
              .to(ImmutableList.of(actor))
              .cc(ImmutableList.of())
              .bcc(ImmutableList.of())
              .subject("Test")
              .body("Verifying that programmatic email works")
              .replyTo(actor)
              .build();
      emailSender.send(email);
      ImmutableList<Message> messages = emailSender.listEmails();
      for (Message message : messages) {
        if (!matches(message, email)) {
          continue;
        }
        message.setFlag(Flags.Flag.DELETED, true);
      }
      handleSuccess();
    } catch (RuntimeException | MessagingException e) {
      if (Threads.isInterruption(e)) {
        return;
      }
      handleError(
          "Cannot confirm that emails work.",
          "Error message: %s\n\nStack:\n%s",
          e.getMessage(),
          Throwables.getStackTraceAsString(e));
    }
  }

  private void handleSuccess() {
    Status prev = lastStatus.getAndSet(Status.HEALTHY);
    if (prev == Status.HEALTHY || prev == Status.TBD) {
      return;
    }
    Alert.builder()
        .severity(Alert.Severity.BENIGN)
        .affectingSomeone()
        .about("Email service is back online.")
        .saying("")
        .send(alerter);
  }

  private void handleError(String topic, String detailFmt, Object... detailArgs) {
    Status prev = lastStatus.getAndSet(Status.BROKEN);
    if (prev == Status.BROKEN) {
      logger.atSevere().log("email service remains broken but not alerting because already did so");
      return;
    }
    Alert.builder()
        .severity(Alert.Severity.ERROR)
        .affectingSomeone()
        .about(topic)
        .saying(detailFmt.formatted(detailArgs))
        .send(alerter);
  }

  private boolean matches(Message message, Email email) throws MessagingException {
    if (!message.getSubject().equals(email.subject())) {
      return false;
    }
    if (!ImmutableList.copyOf(message.getFrom()).equals(ImmutableList.of(email.from()))) {
      return false;
    }
    if (!ImmutableList.copyOf(message.getAllRecipients()).equals(email.to())) {
      return false;
    }
    return true;
  }

  private enum Status {
    TBD,
    BROKEN,
    HEALTHY,
  }
}
