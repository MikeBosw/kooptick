package com.kooptick.jooptick.ignite.email;

import com.kooptick.jooptick.entity.email.InvoiceEmailId;
import java.util.Optional;

public record EmailOutcome(InvoiceEmailId id, Status status, Optional<String> errorRemark) {
  public enum Status {
    SUCCESS,
    FAILURE,
  }
}
