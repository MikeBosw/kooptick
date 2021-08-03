package com.worthworth.scaffold.common.email;

import javax.mail.Message;
import javax.mail.MessagingException;

public interface EmailTransport {
  void send(Message message) throws MessagingException;
}
