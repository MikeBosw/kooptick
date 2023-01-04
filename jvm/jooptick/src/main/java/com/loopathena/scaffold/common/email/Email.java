package com.loopathena.scaffold.common.email;

import com.google.common.collect.ImmutableList;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.util.List;
import java.util.Optional;
import javax.activation.DataSource;
import javax.mail.internet.AddressException;
import javax.mail.internet.InternetAddress;

@RecordBuilder
public record Email(
    InternetAddress from,
    InternetAddress replyTo,
    ImmutableList<InternetAddress> to,
    ImmutableList<InternetAddress> cc,
    ImmutableList<InternetAddress> bcc,
    String subject,
    String body,
    Optional<Attachment> attachment) {

  public Email(
      String from,
      String replyTo,
      List<String> to,
      List<String> cc,
      List<String> bcc,
      String subject,
      String body,
      Optional<Attachment> attachment)
      throws AddressException {
    this(
        toInternetAddresses(ImmutableList.of(from)).stream().findFirst().orElseThrow(),
        toInternetAddresses(ImmutableList.of(replyTo)).stream().findFirst().orElseThrow(),
        toInternetAddresses(to),
        toInternetAddresses(cc),
        toInternetAddresses(bcc),
        subject,
        body,
        attachment);
  }

  private static ImmutableList<InternetAddress> toInternetAddresses(Iterable<String> addresses)
      throws AddressException {
    ImmutableList.Builder<InternetAddress> addressBuilder = new ImmutableList.Builder<>();
    for (String address : addresses) {
      addressBuilder.add(InternetAddress.parse(address));
    }
    return addressBuilder.build();
  }

  public record Attachment(DataSource source, String fileName, String mimeType) {
    public Attachment {
      fileName = fileName.replaceAll("[^a-zA-Z0-9 .]", "").replaceAll(" ", "-");
    }
  }
}
