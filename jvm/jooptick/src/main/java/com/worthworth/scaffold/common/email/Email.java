package com.worthworth.scaffold.common.email;

import com.google.common.collect.ImmutableSet;
import java.util.Optional;
import java.util.Set;
import javax.activation.DataSource;
import javax.mail.internet.AddressException;
import javax.mail.internet.InternetAddress;

public record Email(
    String from,
    String replyTo,
    ImmutableSet<InternetAddress> to,
    ImmutableSet<InternetAddress> cc,
    ImmutableSet<InternetAddress> bcc,
    String subject,
    String body,
    Optional<Attachment> attachment) {

  public Email(
      String from,
      String replyTo,
      Set<String> to,
      Set<String> cc,
      Set<String> bcc,
      String subject,
      String body,
      Optional<Attachment> attachment)
      throws AddressException {
    this(
        from,
        replyTo,
        toInternetAddresses(to),
        toInternetAddresses(cc),
        toInternetAddresses(bcc),
        subject,
        body,
        attachment);
  }

  public record Attachment(DataSource source, String fileName, String mimeType) {
    public Attachment {
      fileName = fileName.replaceAll("[^a-zA-Z0-9 ]", "").replaceAll(" ", "-");
    }
  }

  private static ImmutableSet<InternetAddress> toInternetAddresses(Set<String> addresses)
      throws AddressException {
    ImmutableSet.Builder<InternetAddress> addressBuilder = new ImmutableSet.Builder<>();
    for (String address : addresses) {
      addressBuilder.add(InternetAddress.parse(address));
    }
    return addressBuilder.build();
  }
}
