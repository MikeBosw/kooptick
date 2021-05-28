package com.kooptick.jooptick.ignite.email;

import static com.google.common.base.Preconditions.checkArgument;

import com.kooptick.jooptick.entity.email.InvoiceEmail;
import com.kooptick.jooptick.entity.email.InvoiceEmailId;
import java.util.Optional;

record EmailOutcome(
    InvoiceEmailId id,
    Status status,
    Optional<String> errorRemark,
    Optional<String> rejectionRemark) {

  EmailOutcome {
    checkArgument(errorRemark.isEmpty() || rejectionRemark.isEmpty());
    checkArgument(
        status == Status.SUCCESS || (errorRemark.isPresent() || rejectionRemark.isPresent()));
  }

  static EmailOutcome rejection(InvoiceEmail email, String remark) {
    return new EmailOutcome(email.id(), Status.FAILURE, Optional.empty(), Optional.of(remark));
  }

  public static EmailOutcome error(InvoiceEmail email, String remark) {
    return new EmailOutcome(email.id(), Status.FAILURE, Optional.of(remark), Optional.empty());
  }

  public static EmailOutcome success(InvoiceEmail email) {
    return new EmailOutcome(email.id(), Status.SUCCESS, Optional.empty(), Optional.empty());
  }

  public enum Status {
    SUCCESS,
    FAILURE,
  }
}
