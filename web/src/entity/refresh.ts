import { ImportRefreshRequest } from "../generated/graphql"
import moment, { Moment } from "moment"

export type Refresh = Omit<
  ImportRefreshRequest,
  "kooptian" | "kooptian_id" | "vendor" | "vendor_key" | "import_request" | "__typename"
>

export type RefreshStatus =
  | {
      name: "ackOverdue" | "stuck" | "underway" | "slow" | "glacial"
      readyToDelete?: false
    }
  | { name: "failed" | "succeeded"; readyToDelete: boolean }
  | { name: "rejected"; readyToDelete: boolean; remark: string }

export type RefreshStatusName = RefreshStatus["name"]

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

const getState = (refresh: Refresh): RefreshStatus => {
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
    if (whenRequested.isBefore(moment().subtract(10, "seconds"))) {
      return { name: "ackOverdue" }
    } else {
      return { name: "underway" }
    }
  }
  // we got an ack with a deadline
  if (!whenTerminated || needsResurrection) {
    if (moment().isAfter(deadline.add(10, "seconds"))) {
      // we terminated and failed to resurrect within 10 seconds, or we failed to terminate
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
  const readyToDelete = whenTerminated.isBefore(moment().subtract(2, "minutes"))
  if (rejection_remark) {
    return { name: "rejected", readyToDelete, remark: rejection_remark }
  }
  return { name: didSucceed ? "succeeded" : "failed", readyToDelete }
}

const getDeletionTime = (refresh: Refresh): Moment | undefined => {
  if (!["rejected", "didSucceed", "failed"].includes(getState(refresh).name)) {
    return
  }
  return moment(refresh.when_terminated).add(2, "minutes")
}

export const Refreshes: {
  readonly equal: (a?: Refresh, b?: Refresh) => boolean
  readonly getState: (refresh: Refresh) => RefreshStatus
  /** Returns the Refresh without any extraneous (non-Refresh) properties. */
  readonly pure: (refresh: Refresh) => Refresh
  readonly getDeletionTime: (refresh: Refresh) => Moment | undefined
} = { equal, getState, pure, getDeletionTime }
