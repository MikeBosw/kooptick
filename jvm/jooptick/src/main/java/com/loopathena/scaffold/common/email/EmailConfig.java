package com.loopathena.scaffold.common.email;

public record EmailConfig(
    String localhost,
    String imapServer,
    int imapPort,
    String smtpServer,
    int smtpPort,
    String username,
    String password) {

  public String server(EmailSessionMode mode) {
    return mode == EmailSessionMode.IMAP ? imapServer : smtpServer;
  }

  public int port(EmailSessionMode mode) {
    return mode == EmailSessionMode.IMAP ? imapPort : smtpPort;
  }

  public static EmailConfig gmail(String domain, String username, String password) {
    return new EmailConfig(
        domain, "imap.gmail.com", 993, "smtp.gmail.com", 587, username, password);
  }
}
