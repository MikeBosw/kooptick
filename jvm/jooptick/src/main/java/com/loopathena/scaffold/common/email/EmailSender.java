package com.loopathena.scaffold.common.email;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import java.util.Arrays;
import java.util.Optional;
import java.util.Properties;
import javax.activation.DataHandler;
import javax.inject.Inject;
import javax.inject.Singleton;
import javax.mail.*;
import javax.mail.internet.*;
import org.jetbrains.annotations.NotNull;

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
    Session session = createSession(EmailSessionMode.SMTP);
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

  public ImmutableList<Message> listEmails() {
    Session session = createSession(EmailSessionMode.IMAP);
    try {
      Store store = session.getStore("imaps");
      store.connect();
      Folder main = store.getDefaultFolder();
      if (holdsMessages(main)) {
        return getMessages(main);
      } else {
        Folder[] kids = main.list();
        if (kids.length == 0) {
          return ImmutableList.of();
        }
        Optional<ImmutableList<Message>> inboxMessages =
            Arrays.stream(kids)
                .filter(f -> f.getName().equalsIgnoreCase("inbox"))
                .findFirst()
                .map(EmailSender::getMessages);
        return inboxMessages.orElseGet(
            () ->
                Arrays.stream(kids)
                    .filter(EmailSender::holdsMessages)
                    .findFirst()
                    .map(EmailSender::getMessages)
                    .orElse(ImmutableList.of()));
      }
    } catch (MessagingException e) {
      throw new RuntimeException(e);
    }
  }

  @NotNull
  private static ImmutableList<Message> getMessages(Folder folder) {
    try {
      folder.open(Folder.READ_WRITE);
      Message[] messages = folder.getMessages();
      return ImmutableList.copyOf(messages);
    } catch (MessagingException e) {
      throw new RuntimeException(e);
    }
  }

  private static boolean holdsMessages(Folder f) {
    try {
      return (f.getType() & Folder.HOLDS_MESSAGES) == 1;
    } catch (MessagingException e) {
      throw new RuntimeException(e);
    }
  }

  private Session createSession(EmailSessionMode mode) {
    Properties props = new Properties();
    String modeInfix = mode == EmailSessionMode.IMAP ? "imaps" : "smtp";
    props.put("mail.%s.auth".formatted(modeInfix), true);
    props.put("mail.%s.host".formatted(modeInfix), config.server(mode));
    props.put("mail.%s.localhost".formatted(modeInfix), config.localhost());
    props.put("mail.%s.port".formatted(modeInfix), String.valueOf(config.port(mode)));
    props.put("mail.%s.ssl.protocols".formatted(modeInfix), "TLSv1.2");
    props.put("mail.%s.ssl.trust".formatted(modeInfix), config.server(mode));
    props.put("mail.%s.starttls.enable".formatted(modeInfix), "true");
    Authenticator authenticator =
        new Authenticator() {
          @Override
          protected PasswordAuthentication getPasswordAuthentication() {
            return new PasswordAuthentication(config.username(), config.password());
          }
        };
    return mode == EmailSessionMode.IMAP
        ? Session.getDefaultInstance(props, authenticator)
        : transport.createSession(props, authenticator);
  }

  public static void main(String[] args) throws MessagingException {
    EmailSender sender = Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(EmailSender.class);
    InternetAddress actor = new InternetAddress("service@sidehustle.com");
    sender.send(
        EmailBuilder.builder()
            .from(actor)
            .to(ImmutableList.of(actor))
            .cc(ImmutableList.of())
            .bcc(ImmutableList.of())
            .subject("Test")
            .body("Hello, world!")
            .replyTo(actor)
            .build());
    ImmutableList<Message> emails = sender.listEmails();
    for (Message email : emails) {
      if (email.getSubject().equalsIgnoreCase("Test")
          && email.getFrom()[0].equals(actor)
          && ImmutableList.copyOf(email.getAllRecipients()).equals(ImmutableList.of(actor))) {
        email.setFlag(Flags.Flag.DELETED, true);
      }
    }
  }
}
