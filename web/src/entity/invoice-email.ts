import { InvoiceEmail as InvoiceEmailKtg } from "../generated/graphql"
import moment, { Moment } from "moment"

export type InvoiceEmail = Pick<
  InvoiceEmailKtg,
  | "id"
  | "when_requested"
  | "when_acked"
  | "when_failed"
  | "when_succeeded"
  | "rejection_remark"
  | "error_remark"
  | "invoice_revision"
  | "when_failure_alerted"
  | "when_failure_noticed"
>

export type InvoiceEmailStatus =
  | {
      readonly name: "underway" | "slow" | "glacial"
    }
  | {
      readonly name: "failed" | "rejected"
      readonly when: Moment
      readonly remark: string
    }
  | {
      readonly name: "succeeded"
      readonly when: Moment
    }

const getStatus = (email: InvoiceEmail): InvoiceEmailStatus => {
  const {
    error_remark: errorRemark,
    rejection_remark: rejectionRemark,
    when_acked: tsAcked,
    when_failed: tsFailed,
    when_requested: tsRequested,
    when_succeeded: tsSucceeded,
  } = email
  const whenRequested = moment(tsRequested)
  const whenAcked = tsAcked && moment(tsAcked)
  const whenFailed = tsFailed && moment(tsFailed)
  const whenSucceeded = tsSucceeded && moment(tsSucceeded)
  if (!whenAcked) {
    if (whenRequested.isBefore(moment().subtract(12, "seconds"))) {
      return { name: "glacial" }
    } else if (whenRequested.isBefore(moment().subtract(6, "seconds"))) {
      return { name: "slow" }
    } else {
      return { name: "underway" }
    }
  }
  if (!whenFailed && !whenSucceeded) {
    if (whenRequested.isBefore(moment().subtract(90, "seconds"))) {
      return { name: "glacial" }
    } else if (whenRequested.isBefore(moment().subtract(30, "seconds"))) {
      return { name: "slow" }
    } else {
      return { name: "underway" }
    }
  }
  if (whenFailed) {
    const when = whenFailed
    if (rejectionRemark) {
      return { name: "rejected", when, remark: rejectionRemark }
    } else if (errorRemark) {
      return { name: "failed", when, remark: errorRemark }
    } else {
      return {
        name: "failed",
        when,
        remark: "This email could not be sent due to a temporary outage.",
      }
    }
  }
  return { name: "succeeded", when: whenSucceeded }
}

const equal = (a?: InvoiceEmail, b?: InvoiceEmail): boolean => {
  if (!a || !b) {
    return !a === !b
  }
  return JSON.stringify(pure(a)) === JSON.stringify(pure(b))
}

/** Strips away any superfluous properties. */
const pure = (email: InvoiceEmail): InvoiceEmail => {
  const {
    error_remark,
    id,
    rejection_remark,
    when_acked,
    when_failed,
    when_requested,
    when_succeeded,
    invoice_revision,
    when_failure_alerted,
    when_failure_noticed,
  } = email
  return {
    error_remark,
    id,
    rejection_remark,
    when_acked,
    when_failed,
    when_requested,
    when_succeeded,
    invoice_revision,
    when_failure_alerted,
    when_failure_noticed,
  }
}

export const InvoiceEmails = {
  getStatus,
  equal,
}
