import React, { useEffect, useState } from "react"
import { useKooptianMaybe } from "../../lib/auth/auth-context"
import { useKooptianAttributes, useUpdateKooptianAttributes } from "../../lib/data/kooptian-ops"
import { IMPERSONATION_DEBUG_MODE } from "../../lib/auth/auth-dev"

const KooptianUpdaterImpl: React.FunctionComponent = () => {
  const { data: attributes } = useKooptianAttributes()
  const update = useUpdateKooptianAttributes()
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
        console.error("failed to set Kooptian's time zone to", { timeZone, error })
      })
  }, [updating, attributes])
  return null
}

export const KooptianUpdater: React.FunctionComponent = () => {
  const kooptian = useKooptianMaybe()
  if (!kooptian) {
    return null
  }
  if (IMPERSONATION_DEBUG_MODE) {
    // we don't update the time zone for users that are being impersonated as the admin's time zone
    // may not be the same as the impersonated user's.
    return null
  }
  return <KooptianUpdaterImpl />
}
