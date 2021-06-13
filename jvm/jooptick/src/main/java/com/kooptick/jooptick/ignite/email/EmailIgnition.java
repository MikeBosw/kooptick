package com.kooptick.jooptick.ignite.email;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.email.InvoiceEmail;
import com.kooptick.jooptick.entity.email.InvoiceEmailId;
import com.kooptick.jooptick.entity.pdf.InvoicePdf;
import com.kooptick.jooptick.flagz.JooptickFlagz;
import com.kooptick.jooptick.service.pdf.PdfService;
import com.worthworth.scaffold.bootstrap.Modules;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.Env;
import java.io.IOException;
import java.time.Instant;
import java.util.Optional;
import java.util.Properties;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
import javax.activation.DataHandler;
import javax.activation.DataSource;
import javax.inject.Inject;
import javax.inject.Singleton;
import javax.mail.Address;
import javax.mail.Authenticator;
import javax.mail.Message;
import javax.mail.MessagingException;
import javax.mail.Multipart;
import javax.mail.PasswordAuthentication;
import javax.mail.Session;
import javax.mail.Transport;
import javax.mail.internet.AddressException;
import javax.mail.internet.InternetAddress;
import javax.mail.internet.MimeBodyPart;
import javax.mail.internet.MimeMessage;
import javax.mail.internet.MimeMultipart;
import javax.mail.util.ByteArrayDataSource;

@Singleton
final class EmailIgnition {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final String USERNAME = "service@kooptick.com";
  private static final AtomicReference<String> PASSWORD = new AtomicReference<>();
  private final PdfService pdfService;
  private final Env env;

  @Inject
  EmailIgnition(PdfService pdfService, Env env) {
    PASSWORD.compareAndSet(null, getPasswordFromEnv(env));
    this.pdfService = pdfService;
    this.env = env;
  }

  private static String getPasswordFromEnv(Env env) {
    String password = System.getenv().get("EMAIL_PASSWORD");
    if (password == null || password.isEmpty()) {
      if (env == Env.PROD && JooptickFlagz.IGNITE.get()) {
        throw new IllegalStateException(
            "email password must be specified in Prod when running in Ignite mode");
      }
      return "";
    }
    return password;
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
            new Kooptian(UUID.randomUUID(), "info@booknola.com", "kooptian", Optional.empty()),
            new InvoicePdf("asd", "asd", "sd", "asd", ImmutableList.of()),
            Env.TEST,
            InvoiceEmail.DirectConstructionJustification.TESTING_ONLY);

    Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(EmailIgnition.class).send(email);
  }

  /** @throws AddressException if the recipient email is invalid */
  public void send(InvoiceEmail email) throws AddressException {
    if (env != Env.PROD && PASSWORD.get().isEmpty()) {
      logger.atInfo().log("not sending email because no credentials provided: %s", email);
      return;
    }
    // make sure this stuff is running inside a dedicated thread pool
    InternetAddress[] recipients = InternetAddress.parse(email.recipient());
    Properties props = new Properties();
    props.put("mail.smtp.auth", true);
    props.put("mail.smtp.starttls.enable", "true");
    props.put("mail.smtp.host", "smtp.gmail.com");
    props.put("mail.smtp.port", "587");
    props.put("mail.smtp.ssl.trust", "smtp.gmail.com");
    props.put("mail.smtp.localhost", "kooptick.com");
    props.put("mail.smtp.ssl.protocols", "TLSv1.2");
    Session session =
        Session.getInstance(
            props,
            new Authenticator() {
              @Override
              protected PasswordAuthentication getPasswordAuthentication() {
                return new PasswordAuthentication(USERNAME, PASSWORD.get());
              }
            });
    Message message = new MimeMessage(session);
    try {
      // should use the agency name (in Mike's case, it'd be Book NOLA), not the Kooptian's username
      // ...or the Kooptian's full name.
      message.setFrom(
          new InternetAddress(
              "\"%s\" <service@kooptick.com>".formatted(email.kooptian().username())));
      message.setReplyTo(new Address[] {new InternetAddress(email.kooptian().username())});
      message.setRecipients(Message.RecipientType.TO, recipients);
      message.setRecipient(
          Message.RecipientType.BCC, new InternetAddress(email.kooptian().username()));
      message.setSubject(email.invoiceName());
      MimeBodyPart mimeBodyPart = new MimeBodyPart();
      mimeBodyPart.setContent(
          """
             <p>%s,</p>
             <p>Please find the attached invoice from %s.</p>
             <p>Thank you!</p>
              """
              .formatted(
                  email.recipientFirstName().isBlank()
                      ? "Greetings"
                      : "Dear %s".formatted(email.recipientFirstName()),
                  email.kooptian().username()),
          "text/html");
      Multipart multipart = new MimeMultipart();
      multipart.addBodyPart(mimeBodyPart);
      // now generate and attach the PDF
      logger.atInfo().log("generating PDF for %s", email);
      MimeBodyPart attachment = new MimeBodyPart();
      DataSource source =
          new ByteArrayDataSource(pdfService.generate(email.pdfSpec()), "application/pdf");
      attachment.setDataHandler(new DataHandler(source));
      attachment.setFileName(
          email.invoiceName().replaceAll("[^a-zA-Z0-9 ]", "").replaceAll(" ", "-").concat(".pdf"));
      multipart.addBodyPart(attachment);
      // now we should have both the message body and the PDF attachment ready
      message.setContent(multipart);
      logger.atInfo().log("sending %s", email);
      Transport.send(message);
    } catch (MessagingException | IOException e) {
      throw new RuntimeException(e);
    }
  }
}
