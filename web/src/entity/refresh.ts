import { ImportRefreshRequest } from "../generated/graphql"
import moment, { Moment } from "moment"

export type Refresh = Omit<
  ImportRefreshRequest,
  "kooptian" | "kooptian_id" | "vendor" | "vendor_key" | "import_request" | "__typename"
>

export type RefreshStatus =
  | {
      name: "stuck" | "underway" | "slow" | "glacial"
      readyToDelete?: false
    }
  | { name: "ackOverdue" | "failed" | "succeeded"; readyToDelete: boolean }
  | { name: "rejected"; readyToDelete: boolean; remark: string }

export type RefreshStatusName = RefreshStatus["name"]

/** Strips away any superfluous properties. */
const pure = ({
  deadline,
  did_succeed,
  id,
  needs_resurrection,
  rejection_remark,
  requested_by_ignite,
  when_acknowledged,
  when_requested,
  when_terminated,
}: Refresh): Refresh => {
  return {
    deadline,
    did_succeed,
    id,
    needs_resurrection,
    rejection_remark,
    requested_by_ignite,
    when_acknowledged,
    when_requested,
    when_terminated,
  }
}

const equal = (a?: Refresh, b?: Refresh): boolean => {
  if (!a || !b) {
    return !a === !b
  }
  return JSON.stringify(pure(a)) === JSON.stringify(pure(b))
}

const getStatus = (refresh: Refresh): RefreshStatus => {
  const {
    when_requested: tsRequested,
    when_acknowledged: tsAcknowledged,
    when_terminated: tsTerminated,
    needs_resurrection: needsResurrection,
    did_succeed: didSucceed,
    deadline: tsDeadline,
    rejection_remark,
  } = refresh
  const whenRequested = moment(tsRequested)
  const whenAcknowledged = tsAcknowledged && moment(tsAcknowledged)
  const whenTerminated = tsTerminated && moment(tsTerminated)
  const deadline = tsDeadline && moment(tsDeadline)
  if (!whenAcknowledged || !deadline) {
    if (whenRequested.isBefore(moment().subtract(15, "seconds"))) {
      return {
        name: "ackOverdue",
        readyToDelete: whenRequested.isBefore(moment().subtract(5, "minutes")),
      }
    } else {
      return { name: "underway" }
    }
  }
  // we got an ack with a deadline
  if (!whenTerminated || needsResurrection) {
    if (moment().isAfter(deadline.clone().add(30, "seconds"))) {
      // we terminated and failed to resurrect within 30 seconds, or we failed to terminate
      return { name: "stuck" }
    }
    // we're still approximately under the deadline...
    if (whenRequested.isBefore(moment().subtract(5, "minutes"))) {
      // ...but it's been a long wait
      return { name: "slow" }
    } else if (whenRequested.isBefore(moment().subtract(15, "minutes"))) {
      // ...but it's been a terribly long wait
      return { name: "glacial" }
    } else {
      // ...and so far so good
      return { name: "underway" }
    }
  }
  // we terminated more than 2 minutes ago = ready to delete the request
  const readyToDelete = whenTerminated.isBefore(moment().subtract(2, "minutes"))
  if (rejection_remark) {
    return { name: "rejected", readyToDelete, remark: rejection_remark }
  }
  return { name: didSucceed ? "succeeded" : "failed", readyToDelete }
}

const getReviewTime = (refresh: Refresh): Moment | undefined => {
  if (!refresh.when_acknowledged) {
    return moment(refresh.when_requested).add(11, "seconds")
  }
  if (!["rejected", "didSucceed", "failed"].includes(getStatus(refresh).name)) {
    return
  }
  return moment(refresh.when_terminated).add(361, "seconds")
}

export const Refreshes: {
  readonly equal: (a?: Refresh, b?: Refresh) => boolean
  readonly getStatus: (refresh: Refresh) => RefreshStatus
  /** Returns the Refresh without any extraneous (non-Refresh) properties. */
  readonly pure: (refresh: Refresh) => Refresh
  readonly getReviewTime: (refresh: Refresh) => Moment | undefined
} = { equal, getStatus, pure, getReviewTime }
