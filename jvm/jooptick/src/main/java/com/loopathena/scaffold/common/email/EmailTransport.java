package com.loopathena.scaffold.common.email;

import java.util.Properties;
import javax.mail.Authenticator;
import javax.mail.Message;
import javax.mail.MessagingException;
import javax.mail.Session;

public interface EmailTransport {
  void send(Message message) throws MessagingException;

  default Session createSession(Properties props, Authenticator auth) {
    return Session.getInstance(props, auth);
  }
}
