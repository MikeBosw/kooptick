package com.kooptick.jooptick.ignite.email;

import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.email.InvoiceEmail;
import com.kooptick.jooptick.entity.email.InvoiceEmailId;

record InvoiceEmailRef(InvoiceEmailId id, Kooptian kooptian) {
  public static InvoiceEmailRef from(InvoiceEmail email) {
    return new InvoiceEmailRef(email.id(), email.kooptian());
  }
}
