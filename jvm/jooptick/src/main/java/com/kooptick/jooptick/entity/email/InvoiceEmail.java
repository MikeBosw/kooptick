package com.kooptick.jooptick.entity.email;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.base.Preconditions.checkState;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.pdf.InvoicePdf;
import com.kooptick.jooptick.ignite.email.constants.EmailConstants;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.email.Email;
import com.loopathena.scaffold.common.email.EmailBuilder;
import java.io.UnsupportedEncodingException;
import java.time.Instant;
import java.util.Optional;
import java.util.function.Function;
import javax.mail.internet.AddressException;
import javax.mail.internet.InternetAddress;

/**
 * I didn't bother to write checks on the full-args constructor because the database does enough
 * validation. Instead, make the code noisy about this lack of checks by requiring justification
 * when directly constructing an InvoiceEmail.
 */
public record InvoiceEmail(
    InvoiceEmailId id,
    String invoiceName,
    String recipient,
    String recipientFirstName,
    Instant whenRequested,
    Optional<Instant> whenAckedByIgnite,
    Optional<Instant> whenSucceeded,
    Optional<Instant> whenFailed,
    Optional<String> errorRemark,
    Optional<String> rejectionRemark,
    Kooptian kooptian,
    InvoicePdf pdfSpec,
    Env env,
    DirectConstructionJustification justification) {

  /** See the {@link InvoiceEmail} docs. */
  public enum DirectConstructionJustification {
    STRAIGHT_FROM_DB,
    TESTING_ONLY,
  }

  public InvoiceEmail {
    checkArgument(
        switch (justification) {
          case STRAIGHT_FROM_DB -> true;
          case TESTING_ONLY -> env == Env.TEST;
        },
        "cannot directly construct an InvoiceEmail for test purposes in %s",
        env);
    recipientFirstName = recipientFirstName.replaceAll("[^a-zA-Z]", "");
  }

  public record Update(InvoiceEmail from, InvoiceEmail to) {
    public Update {
      checkArgument(from.id().equals(to.id()));
      checkArgument(from.kooptian().equals(to.kooptian()));
      checkArgument(from.whenRequested().equals(to.whenRequested()));
      checkArgument(from.invoiceName().equals(to.invoiceName()));
      checkArgument(from.pdfSpec().equals(to.pdfSpec()));
      checkArgument(to.whenAckedByIgnite().isPresent());
    }
  }

  public InvoiceEmail withAck(Instant when) {
    checkState(whenAckedByIgnite.isEmpty(), "already acked: %s", this);
    return new InvoiceEmail(
        id,
        invoiceName,
        recipient,
        recipientFirstName,
        whenRequested,
        Optional.of(when),
        whenSucceeded,
        whenFailed,
        errorRemark,
        rejectionRemark,
        kooptian,
        pdfSpec,
        env,
        justification);
  }

  public InvoiceEmail withSuccess(Instant when) {
    checkState(whenAckedByIgnite.isPresent(), "not yet acked: %s", this);
    checkState(whenFailed.isEmpty() && whenSucceeded.isEmpty(), "already terminated: %s", this);
    return new InvoiceEmail(
        id,
        invoiceName,
        recipient,
        recipientFirstName,
        whenRequested,
        whenAckedByIgnite,
        Optional.of(when),
        whenFailed,
        errorRemark,
        rejectionRemark,
        kooptian,
        pdfSpec,
        env,
        justification);
  }

  public InvoiceEmail withRejection(Instant when, String remark) {
    checkState(whenAckedByIgnite.isPresent(), "not yet acked: %s", this);
    checkState(whenFailed.isEmpty() && whenSucceeded.isEmpty(), "already terminated: %s", this);
    return new InvoiceEmail(
        id,
        invoiceName,
        recipient,
        recipientFirstName,
        whenRequested,
        whenAckedByIgnite,
        whenSucceeded,
        Optional.of(when),
        errorRemark,
        Optional.of(remark),
        kooptian,
        pdfSpec,
        env,
        justification);
  }

  /**
   * Requires that {@link this#whenAckedByIgnite()} is present and {@link this#whenSucceeded()} and
   * {@link this#whenFailed()} are absent.
   */
  public InvoiceEmail withError(Instant when, String remark) {
    checkState(whenAckedByIgnite.isPresent(), "not yet acked: %s", this);
    checkState(whenFailed.isEmpty() && whenSucceeded.isEmpty(), "already terminated: %s", this);
    return new InvoiceEmail(
        id,
        invoiceName,
        recipient,
        recipientFirstName,
        whenRequested,
        whenAckedByIgnite,
        whenSucceeded,
        Optional.of(when),
        Optional.of(remark),
        rejectionRemark,
        kooptian,
        pdfSpec,
        env,
        justification);
  }

  public Email toEmail(Optional<Email.Attachment> attachment)
      throws UnsupportedEncodingException, AddressException {
    return EmailBuilder.builder()
        .from(new InternetAddress(EmailConstants.SERVICE_EMAIL_ADDRESS, kooptian.username()))
        .replyTo(new InternetAddress(kooptian.username()))
        .to(ImmutableList.of(new InternetAddress(recipient)))
        .cc(ImmutableList.of())
        .bcc(ImmutableList.of(new InternetAddress(kooptian.username())))
        .subject(invoiceName)
        .body(createBody())
        .attachment(attachment)
        .build();
  }

  public String createBody() {
    return """
        <p>%s,</p>
        <p>Please find the attached invoice from %s.</p>
        <p>Thank you!</p>
         """
        .formatted(
            recipientFirstName.isBlank() ? "Greetings" : "Dear %s".formatted(recipientFirstName),
            kooptian.username());
  }

  public Update update(Function<InvoiceEmail, InvoiceEmail> update) {
    return new Update(this, update.apply(this));
  }

  public boolean terminated() {
    return whenFailed.isPresent() || whenSucceeded.isPresent();
  }
}
