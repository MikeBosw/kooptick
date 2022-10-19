package com.kooptick.jooptick.ignite.email;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.email.InvoiceEmail;
import com.kooptick.jooptick.entity.email.InvoiceEmailId;
import com.kooptick.jooptick.entity.pdf.InvoicePdf;
import com.kooptick.jooptick.service.pdf.PdfService;
import com.worthworth.scaffold.bootstrap.Modules;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.Env;
import com.worthworth.scaffold.common.email.Email;
import com.worthworth.scaffold.common.email.EmailConfig;
import com.worthworth.scaffold.common.email.EmailSender;
import java.io.IOException;
import java.io.InputStream;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import javax.inject.Inject;
import javax.inject.Singleton;
import javax.mail.MessagingException;
import javax.mail.internet.AddressException;
import javax.mail.util.ByteArrayDataSource;

@Singleton
final class InvoiceEmailSender {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final EmailSender sender;
  private final PdfService pdfService;
  private final EmailConfig config;

  @Inject
  InvoiceEmailSender(EmailSender sender, PdfService pdfService, EmailConfig config) {
    this.sender = sender;
    this.pdfService = pdfService;
    this.config = config;
  }

  public static void main(String[] args) throws AddressException {
    InvoiceEmail email =
        new InvoiceEmail(
            new InvoiceEmailId(UUID.randomUUID()),
            "Test Invoice",
            "hadius@gmail.com",
            "Michael",
            Instant.now().minusSeconds(1),
            Optional.of(Instant.now()),
            Optional.of(Instant.now()),
            Optional.empty(),
            Optional.empty(),
            Optional.empty(),
            new Kooptian(
                UUID.randomUUID(), "info@booknola.com", "kooptian", Optional.empty(), true),
            new InvoicePdf("asd", "asd", "sd", "asd", ImmutableList.of()),
            Env.TEST,
            InvoiceEmail.DirectConstructionJustification.TESTING_ONLY);

    Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(InvoiceEmailSender.class).send(email);
  }

  /**
   * @throws AddressException if the recipient email is invalid
   */
  public void send(InvoiceEmail email) throws AddressException {
    if (config.password().isEmpty()) {
      logger.atInfo().log("not sending email because no credentials provided: %s", email);
      return;
    }
    try {
      // should use the agency name (in Mike's case, it'd be Book NOLA), not the Kooptian's username
      // ...or the Kooptian's full name.
      logger.atInfo().log("sending %s", email);
      InputStream fileContent = pdfService.generate(email.pdfSpec());
      Email.Attachment attachment =
          new Email.Attachment(
              new ByteArrayDataSource(fileContent, "application/pdf"),
              email.invoiceName().concat(".pdf"),
              "application/pdf");
      sender.send(email.toEmail(Optional.of(attachment)));
    } catch (MessagingException | IOException e) {
      throw new RuntimeException(e);
    }
  }
}
