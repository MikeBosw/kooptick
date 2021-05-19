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
    console.log("new refresh state:", refresh)
    if (Refreshes.getState(refresh).readyToDelete) {
      this.deleteRefresh(ktg, refresh)
    } else {
      const whenToDelete = Refreshes.getDeletionTime(refresh)
      if (whenToDelete) {
        const timeout = whenToDelete.diff(moment(), "milliseconds")
        console.log(
          "will delete",
          refresh,
          `at ${whenToDelete.toDate().toLocaleTimeString()} in ${timeout}ms`
        )
        window.setTimeout(() => {
          this.deleteRefresh(ktg, refresh)
        }, timeout)
      }
    }
  }

  private deleteRefresh(ktg: KtgClient, refresh: Refresh) {
    deleteImportRefreshRequest(ktg, refresh)
      .then(() => {
        console.log("deleted refresh attempt", refresh)
      })
      .catch((e) => {
        console.error("failed to delete refresh", refresh, "due to:", e)
      })
  }
}
