package com.loopathena.scaffold.common.email;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.flogger.FluentLogger;
import java.util.Properties;
import javax.activation.DataHandler;
import javax.inject.Inject;
import javax.inject.Singleton;
import javax.mail.Address;
import javax.mail.Authenticator;
import javax.mail.Message;
import javax.mail.MessagingException;
import javax.mail.Multipart;
import javax.mail.PasswordAuthentication;
import javax.mail.Session;
import javax.mail.internet.InternetAddress;
import javax.mail.internet.MimeBodyPart;
import javax.mail.internet.MimeMessage;
import javax.mail.internet.MimeMultipart;

@Singleton
public final class EmailSender {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final EmailConfig config;
  private final EmailTransport transport;

  @Inject
  EmailSender(EmailConfig config, EmailTransport transport) {
    this.config = config;
    this.transport = transport;
  }

  public void send(Email email) {
    // make sure this stuff is running inside a dedicated thread pool
    Properties props = new Properties();
    props.put("mail.smtp.auth", true);
    props.put("mail.smtp.host", config.smtpServer());
    props.put("mail.smtp.localhost", config.localhost());
    props.put("mail.smtp.port", String.valueOf(config.smtpPort()));
    props.put("mail.smtp.ssl.protocols", "TLSv1.2");
    props.put("mail.smtp.ssl.trust", config.smtpServer());
    props.put("mail.smtp.starttls.enable", "true");
    Session session =
        transport.createSession(
            props,
            new Authenticator() {
              @Override
              protected PasswordAuthentication getPasswordAuthentication() {
                return new PasswordAuthentication(config.username(), config.password());
              }
            });
    Message message = new MimeMessage(session);
    try {
      // should use the agency name (in Mike's case, it'd be Book NOLA), not the Kooptian's username
      // ...or the Kooptian's full name.
      message.setFrom(email.from());
      message.setReplyTo(new Address[] {email.replyTo()});
      message.setRecipients(Message.RecipientType.TO, email.to().toArray(new InternetAddress[0]));
      message.setRecipients(Message.RecipientType.CC, email.cc().toArray(new InternetAddress[0]));
      message.setRecipients(Message.RecipientType.BCC, email.bcc().toArray(new InternetAddress[0]));
      message.setSubject(email.subject());
      MimeBodyPart mimeBodyPart = new MimeBodyPart();
      mimeBodyPart.setContent(email.body(), "text/html");
      Multipart multipart = new MimeMultipart();
      multipart.addBodyPart(mimeBodyPart);
      if (email.attachment().isPresent()) {
        Email.Attachment attachment = email.attachment().get();
        MimeBodyPart attachmentAsPart = new MimeBodyPart();
        attachmentAsPart.setDataHandler(new DataHandler(attachment.source()));
        attachmentAsPart.setFileName(attachment.fileName());
        multipart.addBodyPart(attachmentAsPart);
      }
      // now we should have both the message body and the PDF attachment ready
      message.setContent(multipart);
      checkState(!config.password().isBlank(), "cannot send email without SMTP credentials");
      logger.atInfo().log("sending %s", email);
      transport.send(message);
    } catch (IllegalStateException | MessagingException e) {
      // I know we're doing withCause + throw, but for some reason the thrown exception didn't print
      logger.atSevere().withCause(e).log("failed to send email: %s", email);
      if (e instanceof RuntimeException re) {
        throw re;
      }
      throw new RuntimeException(e);
    }
  }
}
