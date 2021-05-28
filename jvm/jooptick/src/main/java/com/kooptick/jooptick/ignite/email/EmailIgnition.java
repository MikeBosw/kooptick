package com.kooptick.jooptick.ignite.email;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.email.InvoiceEmail;
import com.kooptick.jooptick.entity.email.InvoiceEmailId;
import com.kooptick.jooptick.entity.pdf.InvoicePdf;
import com.kooptick.jooptick.flagz.JooptickFlagz;
import com.worthworth.scaffold.common.Env;
import java.time.Instant;
import java.util.Optional;
import java.util.Properties;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;
import javax.inject.Singleton;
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

@Singleton
final class EmailIgnition {
  private static final String USERNAME = "service@kooptick.com";
  private static final AtomicReference<String> PASSWORD = new AtomicReference<>();

  @Inject
  EmailIgnition(Env env) {
    PASSWORD.compareAndSet(null, getPasswordFromEnv(env));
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
            Instant.now().minusSeconds(1),
            Optional.of(Instant.now()),
            Optional.of(Instant.now()),
            Optional.empty(),
            Optional.empty(),
            Optional.empty(),
            new Kooptian(UUID.randomUUID(), "info@booknola.com", "kooptian"),
            new InvoicePdf("asd", "asd", "sd", "asd", ImmutableList.of()),
            Env.TEST,
            InvoiceEmail.DirectConstructionJustification.TESTING_ONLY);

    new EmailIgnition(Env.PROD).send(email);
  }

  /** @throws AddressException if the recipient email is invalid */
  public void send(InvoiceEmail email) throws AddressException {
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
      // TODO: use the agency name (in Mike's case, it'd be Book NOLA), not the Kooptian's username.
      message.setFrom(
          new InternetAddress(
              "\"%s\" <service@kooptick.com>".formatted(email.kooptian().username())));
      message.setRecipients(Message.RecipientType.TO, recipients);
      message.setSubject(email.invoiceName());
      MimeBodyPart mimeBodyPart = new MimeBodyPart();
      mimeBodyPart.setContent(
          "Please see attached %s from %s."
              .formatted(email.invoiceName(), email.kooptian().username()),
          "text/html");
      Multipart multipart = new MimeMultipart();
      multipart.addBodyPart(mimeBodyPart);
      message.setContent(multipart);
      Transport.send(message);
    } catch (MessagingException e) {
      throw new RuntimeException(e);
    }
  }
}
