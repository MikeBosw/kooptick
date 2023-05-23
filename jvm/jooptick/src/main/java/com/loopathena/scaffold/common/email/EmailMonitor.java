package com.loopathena.scaffold.common.email;

import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.base.Throwables;
import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.ignite.email.constants.EmailConstants;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.alert.AlertSender;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Threads;
import java.io.UnsupportedEncodingException;
import java.util.Optional;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import java.util.stream.Stream;
import javax.inject.Inject;
import javax.inject.Singleton;
import javax.mail.Flags;
import javax.mail.Folder;
import javax.mail.Message;
import javax.mail.MessagingException;
import javax.mail.internet.InternetAddress;
import javax.mail.search.AndTerm;
import javax.mail.search.BodyTerm;
import javax.mail.search.SubjectTerm;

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
      try {
        AndTerm query = new AndTerm(new SubjectTerm(email.subject()), new BodyTerm(email.body()));
        Optional<EmailSender.FolderMessages> sent = emailSender.listEmails("Sent Mail", query);
        Optional<EmailSender.FolderMessages> inbox = emailSender.listEmails("INBOX", query);
        Optional<EmailSender.FolderMessages> all = emailSender.listEmails("All Mail", query);
        if (inbox.isPresent() && sent.isPresent() && all.isPresent()) {
          var folders = Stream.of(inbox.get(), sent.get(), all.get()).collect(toImmutableList());
          for (EmailSender.FolderMessages fm : folders) {
            Folder folder = fm.folder();
            String folderName = folder.getName();
            ImmutableList<Message> messages = fm.messages();
            folder.open(Folder.READ_WRITE);
            int deletions = 0;
            for (Message message : messages) {
              message.setFlag(Flags.Flag.DELETED, true);
              deletions++;
              if (deletions % 15 == 0) {
                folder.expunge();
              }
              logger.atInfo().atMostEvery(15, TimeUnit.SECONDS).log(
                  "deleted %d/%d test emails in folder %s", deletions, messages.size(), folderName);
            }
            logger.atInfo().log(
                "deleted all test emails (%s/%s) from folder %s",
                messages.size(), messages.size(), folderName);
            folder.expunge();
            folder.close(true);
          }
        }
      } catch (MessagingException e) {
        logger.atSevere().atMostEvery(15, TimeUnit.MINUTES).withCause(e).log(
            "failed to delete test emails");
      }
      handleSuccess();
    } catch (RuntimeException e) {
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

  private enum Status {
    TBD,
    BROKEN,
    HEALTHY,
  }

  public static void main(String[] args) {
    var sender = Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(EmailSender.class);
    var shutdown = Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(Shutdown.class);
    var alerter = Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(AlertSender.class);
    var emailConfig = Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(EmailConfig.class);
    var emailMonitor = new EmailMonitor(sender, emailConfig, shutdown, alerter);
    emailMonitor.runEmailTest();
  }
}
