import { Refresh, Refreshes } from "../../entity/refresh"
import { KtgClient } from "../ktg/ktg"
import { deleteImportRefreshRequest } from "../data/integration-ops"
import moment from "moment"

type RefreshManagerState = {
  refresh: Refresh | undefined
}

export class RefreshManager {
  private readonly state: RefreshManagerState = { refresh: undefined }
  private timeoutId: number | undefined

  see(ktg: KtgClient, refresh: Refresh): void {
    if (Refreshes.equal(this.state.refresh, refresh)) {
      return
    }
    if (this.timeoutId) {
      clearTimeout(this.timeoutId)
      this.timeoutId = undefined
    }
    console.log(`new refresh state ${Refreshes.getStatus(refresh)}:`, refresh)
    this.state.refresh = refresh
    if (Refreshes.getStatus(refresh).readyToDelete) {
      this.deleteRefreshIfReady(ktg, refresh)
    } else {
      const whenToReview = Refreshes.getReviewTime(refresh)
      if (whenToReview) {
        const timeout = whenToReview.diff(moment(), "milliseconds")
        console.log(
          "will review",
          refresh,
          `at ${whenToReview.toDate().toLocaleTimeString()} in ${timeout}ms`
        )
        window.setTimeout(() => {
          this.deleteRefreshIfReady(ktg, refresh)
        }, timeout)
      }
    }
  }

  private deleteRefreshIfReady(ktg: KtgClient, refresh: Refresh) {
    if (!Refreshes.equal(this.state.refresh, refresh)) {
      return
    }
    if (!Refreshes.getStatus(refresh).readyToDelete) {
      return
    }
    deleteImportRefreshRequest(ktg, refresh)
      .then(() => {
        console.log("deleted refresh attempt", refresh)
      })
      .catch((e) => {
        console.error("failed to delete refresh", refresh, "due to:", e)
      })
  }
}
