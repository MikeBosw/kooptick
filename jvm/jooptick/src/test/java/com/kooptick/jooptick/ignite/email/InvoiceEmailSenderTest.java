package com.kooptick.jooptick.ignite.email;

import static com.google.common.truth.Truth.assertThat;
import static com.kooptick.jooptick.common.testing.TestEntities.UUID_0;
import static com.kooptick.jooptick.common.testing.TestEntities.UUID_1;
import static java.util.stream.Collectors.joining;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.google.common.collect.ImmutableList;
import com.google.inject.Guice;
import com.google.inject.Injector;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.email.InvoiceEmail;
import com.kooptick.jooptick.entity.email.InvoiceEmailId;
import com.kooptick.jooptick.entity.pdf.InvoicePdf;
import com.kooptick.jooptick.service.pdf.PdfService;
import com.worthworth.scaffold.common.Env;
import com.worthworth.scaffold.common.email.Email;
import com.worthworth.scaffold.common.email.EmailConfig;
import com.worthworth.scaffold.common.email.EmailSender;
import com.worthworth.scaffold.common.email.EmailTransport;
import com.worthworth.scaffold.common.time.testing.FakeClock;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Optional;
import javax.mail.Message;
import javax.mail.MessagingException;
import javax.mail.internet.AddressException;
import javax.mail.internet.InternetAddress;
import javax.mail.util.ByteArrayDataSource;
import org.jetbrains.annotations.NotNull;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.runner.RunWith;
import org.mockito.ArgumentCaptor;
import org.mockito.junit.MockitoJUnitRunner;

@RunWith(MockitoJUnitRunner.class)
class InvoiceEmailSenderTest {

  EmailSender sender;
  PdfService pdfService;
  EmailTransport transport;
  FakeClock clock;
  InvoiceEmailSender ignition;

  @BeforeEach
  void setUp() {
    clock = new FakeClock();
    clock.freeze();
    transport = mock(EmailTransport.class);
    Injector injector =
        Guice.createInjector(
            binder -> binder.bind(EmailTransport.class).toInstance(transport),
            binder -> binder.bind(Env.class).toInstance(Env.TEST),
            new EmailConfigModule("password"));
    sender = injector.getInstance(EmailSender.class);
    EmailConfig emailConfig = injector.getInstance(EmailConfig.class);
    pdfService = mock(PdfService.class);
    ignition = new InvoiceEmailSender(sender, pdfService, emailConfig);
    when(pdfService.generate(any()))
        .thenReturn(new ByteArrayInputStream("".getBytes(StandardCharsets.UTF_8)));
  }

  @Test
  void send__success() throws MessagingException, IOException {
    InvoiceEmail email = createEmail();
    ArgumentCaptor<Message> messageCaptor = ArgumentCaptor.forClass(Message.class);
    ignition.send(email);
    verify(transport).send(messageCaptor.capture());
    Message message = messageCaptor.getValue();
    assertThat(toString(message).strip()).isEqualTo(getExpectedMessage(email).strip());
  }

  @Test
  void testAssumptionsOk() throws IOException, AddressException {
    InvoiceEmail invoice = createEmail();
    assertThat(getExpectedMessage(invoice))
        .isEqualTo(
            getExpectedMessage(
                invoice.toEmail(
                    Optional.of(
                        new Email.Attachment(
                            new ByteArrayDataSource(
                                new ByteArrayInputStream("".getBytes(StandardCharsets.UTF_8)),
                                "application/pdf"),
                            "Invoice Title.pdf",
                            "application/pdf")))));
  }

  private String getExpectedMessage(Email email) {
    return String.join(
        "",
        "From: %s\n".formatted(email.from()),
        "Reply-To: %s\n".formatted(email.replyTo()),
        "To: %s\n"
            .formatted(email.to().stream().map(InternetAddress::toString).collect(joining(","))),
        email.cc().isEmpty()
            ? ""
            : "Cc: %s\n"
                .formatted(
                    email.cc().stream().map(InternetAddress::toString).collect(joining(","))),
        email.bcc().isEmpty()
            ? ""
            : "Bcc: %s\n"
                .formatted(
                    email.bcc().stream().map(InternetAddress::toString).collect(joining(","))),
        "Subject: %s\n".formatted(email.subject()),
        """
MIME-Version: 1.0
Content-Type: multipart/mixed;\s

Content-Type: text/html; charset=us-ascii
Content-Transfer-Encoding: 7bit

%s
"""
            .formatted(email.body()),
        email
            .attachment()
            .map(
                attachment ->
                    """
Content-Type: %s; name=%s
Content-Transfer-Encoding: 7bit
Content-Disposition: attachment; filename=%s
"""
                        .formatted(
                            attachment.mimeType(), attachment.fileName(), attachment.fileName()))
            .orElse(""));
  }

  private String getExpectedMessage(InvoiceEmail email) {
    return """
        From: "info@booknola.com" <service@kooptick.com>
        Reply-To: info@booknola.com
        To: recipient@nowhere.com
        Bcc: info@booknola.com
        Subject: Invoice Title
        MIME-Version: 1.0
        Content-Type: multipart/mixed;\s

        Content-Type: text/html; charset=us-ascii
        Content-Transfer-Encoding: 7bit

        %s
        Content-Type: application/pdf; name=Invoice-Title.pdf
        Content-Transfer-Encoding: 7bit
        Content-Disposition: attachment; filename=Invoice-Title.pdf
        """
        .formatted(email.createBody());
  }

  private static String toString(Message message) throws IOException, MessagingException {
    ByteArrayOutputStream baos = new ByteArrayOutputStream();
    message.writeTo(baos);
    String raw = baos.toString(StandardCharsets.UTF_8);
    return Arrays.stream(raw.split("\r"))
        .filter(s -> !s.contains("----"))
        .filter(s -> !s.contains("Message-ID"))
        .collect(joining());
  }

  @NotNull
  private InvoiceEmail createEmail() {
    return new InvoiceEmail(
        new InvoiceEmailId(UUID_0),
        "Invoice Title",
        "recipient@nowhere.com",
        "Odinson",
        clock.rightNow(),
        Optional.of(clock.rightNow()),
        Optional.empty(),
        Optional.empty(),
        Optional.empty(),
        Optional.empty(),
        new Kooptian(UUID_1, "info@booknola.com", "kooptian", Optional.empty(), true),
        new InvoicePdf("asd", "asd", "sd", "asd", ImmutableList.of()),
        Env.TEST,
        InvoiceEmail.DirectConstructionJustification.TESTING_ONLY);
  }
}
