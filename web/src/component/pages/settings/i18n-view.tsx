import { Card, CardContent, CardHeader, Divider, Link, Typography } from "@mui/material"
import React, { useState } from "react"
import TextFieldWithActions from "../../text-field-with-actions/text-field-with-actions"
import { getAdornment } from "../../../lib/money/currency"
import { useKooptianPrefs, useUpdateKooptianPrefs } from "../../../lib/data/kooptian-ops"
import Gh from "../../grid/gh"
import Gv from "../../grid/gv"
import { useDefaultInvoiceCurrency } from "../../../lib/data/i18n-ops"

const I18nView: React.FunctionComponent = () => {
  const { data: prefs } = useKooptianPrefs()
  const updatePrefs = useUpdateKooptianPrefs()
  const { data: currentChoice } = useDefaultInvoiceCurrency()
  const [isUpdating, setIsUpdating] = useState(false)
  const save = async (value: string) => {
    if (!prefs) {
      return
    }
    const locale = value === "USD" ? "en-US" : new Intl.NumberFormat().resolvedOptions().locale
    getAdornment({ locale, code: value })
    setIsUpdating(true)
    try {
      await updatePrefs({ ...prefs, i18n: { currency: { locale, code: value } } })
    } finally {
      setIsUpdating(false)
    }
  }
  return (
    <Card>
      <CardHeader title={"Currency Settings"} />
      <CardContent>
        <Gv spacious>
          <Gh>
            <Typography>
              Here you can select the currency that should appear in your invoices.
            </Typography>
          </Gh>
          <Gh>
            <Typography>
              If you need multiple currencies, please inform{" "}
              <Link href={"mailto://help@kooptick.com"}>help@kooptick.com</Link>.
            </Typography>
          </Gh>
          <span />
          <Divider />
          <Gh>
            <Gv squish>
              {currentChoice?.code && (
                <TextFieldWithActions
                  render={{
                    allowInput: (rendered) => !!rendered.match(/^[A-Za-z ]*$/),
                    renderingToValue: (rendered) => rendered.toUpperCase(),
                    valueToRendering: (value) => value.toUpperCase(),
                  }}
                  defaultValue={currentChoice.code}
                  context={currentChoice}
                  onSave={save}
                  disabled={!prefs || isUpdating}
                />
              )}
            </Gv>
          </Gh>
        </Gv>
      </CardContent>
    </Card>
  )
}

export default I18nView
