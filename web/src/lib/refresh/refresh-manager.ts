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
    if (Refreshes.getState(refresh).readyToDelete) {
      deleteImportRefreshRequest(ktg, refresh).then()
    }
  }
}
