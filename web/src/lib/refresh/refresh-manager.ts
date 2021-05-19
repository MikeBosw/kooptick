import { Refresh, Refreshes } from "../../entity/refresh"
import { KtgClient } from "../ktg/ktg"
import { deleteImportRefreshRequest } from "../data/integration-ops"

type RefreshManagerState = {
  refresh: Refresh | undefined
}

export class RefreshManager {
  private readonly state: RefreshManagerState = { refresh: undefined }

  see(ktg: KtgClient, refresh: Refresh): void {
    if (Refreshes.equal(this.state.refresh, refresh)) {
      return
    }
    console.log("new refresh state:", refresh)
    if (Refreshes.getState(refresh).readyToDelete) {
      deleteImportRefreshRequest(ktg, refresh)
        .then(() => {
          console.log("deleted refresh attempt", refresh)
        })
        .catch((e) => {
          console.error("failed to delete refresh", refresh, "due to:", e)
        })
    }
  }
}
