package com.worthworth.scaffold.common.email;

import javax.mail.Message;
import javax.mail.MessagingException;

interface EmailTransport {
  void send(Message message) throws MessagingException;
}
