import React, { useEffect, useState } from "react"
import { useKooptianMaybe } from "../../lib/auth/auth-context"
import { useKooptianAttributes, useUpdateKooptianAttributes } from "../../lib/data/kooptian-ops"
import { IMPERSONATION_DEBUG_MODE, IMPERSONATION_DEEP_MODE } from "../../lib/auth/auth-dev"
import { useAlerts } from "../../lib/alerts/alerts-context"

const KooptianUpdaterImpl: React.FunctionComponent = () => {
  const { data: attributes } = useKooptianAttributes()
  const update = useUpdateKooptianAttributes()
  const { alerter } = useAlerts()
  const [updating, setUpdating] = useState(false)
  useEffect(() => {
    if (!attributes || attributes.timeZone || updating) {
      return
    }
    setUpdating(true)
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
    update({ timeZone })
      .then(() => {
        console.log("set Kooptian's time zone to", { timeZone })
      })
      .catch((error) => {
        const message = (error instanceof Error ? error.message : `${error}`) || "unknown error"
        alerter.alertAdmin("failed to set Kooptian's time zone", message, { timeZone, error })
      })
  }, [updating, attributes])
  return null
}

export const KooptianUpdater: React.FunctionComponent = () => {
  const kooptian = useKooptianMaybe()
  if (!kooptian) {
    return null
  }
  if (IMPERSONATION_DEBUG_MODE || IMPERSONATION_DEEP_MODE) {
    // we don't update the time zone for users that are being impersonated as the admin's time zone
    // may not be the same as the impersonated user's. even in deep mode.
    return null
  }
  return <KooptianUpdaterImpl />
}
