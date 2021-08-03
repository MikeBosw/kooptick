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
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.email.InvoiceEmail;
import com.kooptick.jooptick.entity.email.InvoiceEmailId;
import com.kooptick.jooptick.entity.pdf.InvoicePdf;
import com.kooptick.jooptick.service.pdf.PdfService;
import com.worthworth.scaffold.common.Env;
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
import org.jetbrains.annotations.NotNull;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.runner.RunWith;
import org.mockito.ArgumentCaptor;
import org.mockito.junit.MockitoJUnitRunner;

@RunWith(MockitoJUnitRunner.class)
class EmailIgnitionTest {
  PdfService pdfService;
  EmailTransport transport;
  FakeClock clock;
  EmailIgnition ignition;

  @BeforeEach
  void setUp() {
    clock = new FakeClock();
    clock.freeze();
    pdfService = mock(PdfService.class);
    transport = mock(EmailTransport.class);
    ignition = new EmailIgnition(pdfService, transport, Env.TEST, Optional.of(() -> "pass"));
    when(pdfService.generate(any()))
        .thenReturn(new ByteArrayInputStream("".getBytes(StandardCharsets.UTF_8)));
  }

  @Test
  void send() throws MessagingException, IOException {
    InvoiceEmail email = createEmail();
    ArgumentCaptor<Message> messageCaptor = ArgumentCaptor.forClass(Message.class);
    ignition.send(email);
    verify(transport).send(messageCaptor.capture());
    Message message = messageCaptor.getValue();
    assertThat(toString(message).strip()).isEqualTo(getExpectedMessage(email).strip());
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
        .formatted(EmailIgnition.createBody(email));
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
        new Kooptian(UUID_1, "info@booknola.com", "kooptian", Optional.empty()),
        new InvoicePdf("asd", "asd", "sd", "asd", ImmutableList.of()),
        Env.TEST,
        InvoiceEmail.DirectConstructionJustification.TESTING_ONLY);
  }
}
