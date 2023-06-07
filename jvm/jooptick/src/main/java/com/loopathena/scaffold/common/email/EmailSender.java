package com.loopathena.scaffold.common.email;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import java.io.UnsupportedEncodingException;
import java.util.Arrays;
import java.util.Optional;
import java.util.Properties;
import javax.activation.DataHandler;
import javax.inject.Inject;
import javax.inject.Singleton;
import javax.mail.*;
import javax.mail.internet.*;
import javax.mail.search.SearchTerm;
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
      mimeBodyPart.setContent(email.body(), "text/html; charset=UTF-8");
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

  public record FolderMessages(Folder folder, ImmutableList<Message> messages) {}

  public Optional<FolderMessages> listEmails(String folderName, SearchTerm searchTerm) {
    Session session = createSession(EmailSessionMode.IMAP);
    try {
      Store store = session.getStore("imaps");
      store.connect();
      Folder main = store.getDefaultFolder();
      if (holdsMessages(main) && main.getName().equalsIgnoreCase(folderName)) {
        return Optional.of(new FolderMessages(main, getMessages(main)));
      }
      Optional<Folder> folderMaybe = getSubFolder(folderName, main);
      if (folderMaybe.isEmpty()) {
        return Optional.empty();
      }
      Folder folder = folderMaybe.get();
      try {
        folder.open(Folder.READ_ONLY);
        ImmutableList<Message> messages = ImmutableList.copyOf(folder.search(searchTerm));
        folder.close(false);
        return Optional.of(new FolderMessages(folderMaybe.orElseThrow(), messages));
      } catch (MessagingException e) {
        throw new RuntimeException(e);
      }
    } catch (MessagingException e) {
      throw new RuntimeException(e);
    }
  }

  @NotNull
  private static Optional<Folder> getSubFolder(String folderName, Folder main)
      throws MessagingException {
    Optional<Folder> folder;
    Folder[] kids = main.list();
    if (kids.length == 0) {
      folder = Optional.empty();
    }
    if (folderName.strip().equalsIgnoreCase("inbox")) {
      folder = Arrays.stream(kids).filter(f -> f.getName().equalsIgnoreCase("inbox")).findFirst();
    } else {
      Optional<Folder> gmailFolder =
          Arrays.stream(kids).filter(f -> f.getName().equalsIgnoreCase("[Gmail]")).findFirst();
      if (gmailFolder.isPresent()) {
        Folder[] gmailFolders = gmailFolder.get().list();
        folder =
            Arrays.stream(gmailFolders)
                .filter(f -> f.getName().equalsIgnoreCase(folderName))
                .findFirst();
      } else {
        folder = Optional.empty();
      }
    }
    return folder;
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

  public static void sendInvoicesCreatedEmail()
      throws AddressException, UnsupportedEncodingException {
    EmailSender sender = Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(EmailSender.class);
    Email email =
        EmailBuilder.builder()
            .from(new InternetAddress("service@kooptick.com", "Kooptick"))
            .to(ImmutableList.of(new InternetAddress("nobody@kooptick.com")))
            .cc(ImmutableList.of())
            .bcc(ImmutableList.of(new InternetAddress("mb@kooptick.com")))
            .subject("Invoices have been created for 30 properties that you manage")
            .body(
                """
                Greetings,

                Invoices have been created reflecting the bookings for April that you imported from Hostfully.

                You can view the invoices at (<a href="https://www.kooptick.com/invoices">https://www.kooptick.com/invoices</a>).

                See something missing? You have 5 properties that are not currently associated with an owner in Hostfully. To review which properties lack an owner, just look at the bottom of the <a href="https://www.kooptick.com/settings">Settings</a> page in Kooptick.

                Please don't hesitate to let us know if you have any questions.

                Best,
                Kooptick
                """
                    .replaceAll("\n", "<br>"))
            .replyTo(new InternetAddress("help@kooptick.com"))
            .build();
    sender.send(email);
  }

  public static void sendIntegrationSuccessEmailVanilla()
      throws AddressException, UnsupportedEncodingException {
    EmailSender sender = Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(EmailSender.class);
    Email email =
        EmailBuilder.builder()
            .from(new InternetAddress("service@kooptick.com", "Kooptick"))
            // hosting@restfulretreats.ca
            .to(ImmutableList.of(new InternetAddress("hadius@gmail.com")))
            .replyTo(new InternetAddress("help@kooptick.com", "Kooptick"))
            .cc(ImmutableList.of())
            .bcc(ImmutableList.of(new InternetAddress("mb@kooptick.com")))
            .subject("Kooptick onboarding: invoice customization and early bird discount")
            .body(
                """
Welcome to Kooptick!

As part of our launch promotion, there is a 25% discount for the first 25 subscribers. Please note that new monthly subscriptions are limited to ensure that everyone is onboarded smoothly.

Kooptick's default formula may work out-of-the-box for your specific practices. If not, we can help you customize it as part of the onboarding process. (Formula details can also be found under "Accounting Default Settings" on the <a href="https://www.kooptick.com/settings#booking-income">Settings</a> page.)

Please don't hesitate to email us at help@kooptick.com if you have any questions. We respond 👋

Best,
Kooptick
                """
                    .replaceAll("\n", "<br>"))
            .replyTo(new InternetAddress("help@kooptick.com"))
            .build();
    sender.send(email);
  }

  public static void sendIntegrationSuccessEmail()
      throws AddressException, UnsupportedEncodingException {
    EmailSender sender = Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(EmailSender.class);
    Email email =
        EmailBuilder.builder()
            .from(new InternetAddress("service@kooptick.com", "Kooptick"))
            // reservations@stayeverluxe.com
            .to(ImmutableList.of(new InternetAddress("hadius@gmail.com")))
            .replyTo(new InternetAddress("help@kooptick.com", "Kooptick"))
            .cc(ImmutableList.of())
            .bcc(ImmutableList.of(new InternetAddress("mb@kooptick.com")))
            .subject("Properties successfully imported from Hostfully")
            .body(
                """
Greetings,

Your properties have been successfully imported from Hostfully.

To generate invoices, just select the booking(s) you want to include and use the "Create" button:
https://www.kooptick.com/invoices/create-batch/review#20230501-20230531

Please don't hesitate to email us at help@kooptick.com if you have any questions. We respond 👋

p.s.

The default formula may or may not work out of the box for your specific practices. If everything
looks good as-is, great. If not, we can help you customize Kooptick as part of the onboarding
process, or you can modify the formula directly under "Accounting Default Settings" on the
<a href="https://www.kooptick.com/settings#booking-income">settings page</a>.

Best,
Kooptick
                """
                    .replaceAll("\n", "<br>"))
            .replyTo(new InternetAddress("help@kooptick.com"))
            .build();
    sender.send(email);
  }

  public static void sendTailoringEmail() throws AddressException, UnsupportedEncodingException {
    EmailSender sender = Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(EmailSender.class);
    Email email =
        EmailBuilder.builder()
            .from(new InternetAddress("service@kooptick.com", "Kooptick"))
            .to(ImmutableList.of(new InternetAddress("hadius@gmail.com")))
            .replyTo(new InternetAddress("help@kooptick.com", "Kooptick"))
            .cc(ImmutableList.of())
            .bcc(ImmutableList.of(new InternetAddress("mb@kooptick.com")))
            .subject("Kooptick: making sure all is whale with your invoices and accounting")
            .body(
                """
Hi,

I see that you've imported several properties from Hostfully and successfully created five test \
invoices, which is excellent. If you'll indulge me, I'd like to explain what's on offer for you as \
an early adopter. My name is Michael, by the way 👋 I'm one of the founders.

Kooptick might work for you with its out-of-the-box settings. If so, great. If not, though, we can \
help a great deal - and that's sort of the idea, in fact. Unlike with other accounting apps \
(QuickBooks, Hostfully reports, etc), Kooptick can be configured on your behalf, tailored for your \
specific practices. Feel free to chat with us about how you'd like invoices to be calculated - or \
ask us for ideas if you're not sure - and we can configure things accordingly.

When feasible, brand new features can also be added based on your needs. That is an advantage \
exclusive to our early-bird clients. At this stage, it's a bit like having an in-house software \
engineer working to automate your business, except that it's $99 a month. The reason for this of \
course is that your feedback helps me to develop our product.

For instance, how is your business doing, and how do you track that, ideally? Thanks to feedback \
from my co-founder, whose 70+ properties have been invoiced via Kooptick for years, the app now \
features exportable <a href="https://www.kooptick.com/reports/create">reports</a> based on past \
invoices. The reports, again, we can tailor on your behalf so that they show the information you \
actually wish to see. Here's a simple example based on your five test invoices:

If you think our service might be of use, please don't hesitate to book a session with us at \
<a href="https://calendly.com/kooptick/onboarding">https://calendly.com/kooptick/onboarding</a>.

Best regards,
Michael Bosworth
Founder of Kooptick
                """
                    .replaceAll("\n", "<br>"))
            .replyTo(new InternetAddress("help@kooptick.com"))
            .build();
    sender.send(email);
  }

  public static void sendNoOwnersEmail() throws AddressException, UnsupportedEncodingException {
    // https://www.kooptick.com/invoices/create-batch/review#20230501-20230531
    EmailSender sender = Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(EmailSender.class);
    Email email =
        EmailBuilder.builder()
            .from(new InternetAddress("service@kooptick.com", "Kooptick"))
            .to(ImmutableList.of(new InternetAddress("hadius@gmail.com")))
            .replyTo(new InternetAddress("help@kooptick.com", "Kooptick"))
            .cc(ImmutableList.of())
            .bcc(ImmutableList.of(new InternetAddress("mb@kooptick.com")))
            .subject("Properties successfully imported from Hostfully")
            .body(
                """
Greetings,

Your 17 properties have been successfully imported from Hostfully. However, it looks like none of
them are currently associated with an owner:

<a href="https://www.kooptick.com/onboard/verify">https://www.kooptick.com/onboard/verify</a>

To generate invoices, you'll need to associate at least one property with an owner on the Hostfully
side. Once that's done, you can use the Refresh button in Kooptick to load the latest data.

Please don't hesitate to email us at help@kooptick.com if you have any questions. We respond 👋

Best,
Kooptick
                """
                    .replaceAll("\n", "<br>"))
            .replyTo(new InternetAddress("help@kooptick.com"))
            .build();
    sender.send(email);
  }

  public static void sendInvoiceFixedEmail() throws AddressException, UnsupportedEncodingException {
    EmailSender sender = Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(EmailSender.class);
    Email email =
        EmailBuilder.builder()
            .from(new InternetAddress("service@kooptick.com", "Kooptick"))
            .to(ImmutableList.of(new InternetAddress("hadius@gmail.com")))
            .replyTo(new InternetAddress("help@kooptick.com", "Kooptick"))
            .cc(ImmutableList.of())
            .bcc(ImmutableList.of(new InternetAddress("mb@kooptick.com")))
            .subject("Corrections have been made to your invoices")
            .body(
                """
Greetings,

As you may have noticed, the Summary view on the Invoice page in Kooptick was not displaying the
expected subtotal. This issue should now be resolved. You can use the Download PDF button to verify
that the invoice details now match the Summary.

Here is an example: https://www.kooptick.com/invoices/48ba0bda-a644-4cac-bff8-0d519d1e4d43

This being said, the default formula used to calculate invoices may or may not work for you. If it
works out of the box, great. If not, we can help you customize it as part of the onboarding process.

Please don't hesitate to email us at help@kooptick.com if you have any questions or requests. We
respond 👋

Best,
Kooptick
"""
                    .replaceAll("\n", "<br>"))
            .replyTo(new InternetAddress("help@kooptick.com"))
            .build();
    sender.send(email);
  }

  public static void sendTestEmail() throws AddressException, UnsupportedEncodingException {
    EmailSender sender = Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(EmailSender.class);
    Email email =
        EmailBuilder.builder()
            .from(new InternetAddress("service@kooptick.com", "Kooptick"))
            .to(ImmutableList.of(new InternetAddress("hadius@gmail.com")))
            .replyTo(new InternetAddress("help@kooptick.com", "Kooptick"))
            .cc(ImmutableList.of())
            .bcc(ImmutableList.of(new InternetAddress("mb@kooptick.com")))
            .subject("This is just a test email")
            .body("""
Nothing to say really.
""".replaceAll("\n", "<br>"))
            .replyTo(new InternetAddress("help@kooptick.com"))
            .build();
    sender.send(email);
  }

  public static void main(String[] args) throws MessagingException, UnsupportedEncodingException {
    sendTailoringEmail();
  }
}
