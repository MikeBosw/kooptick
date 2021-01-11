import React, { FunctionComponent, useState } from "react"
import Layout from "../../layout"
import { IntegrationAccountingView } from "../../integration/integration-accounting-view"
import { IntegrationVerifyView } from "../../integration/integration-verify-view"
import Gv from "../../grid/gv"
import { Card, CardContent, CardHeader, Typography } from "@material-ui/core"
import TextFieldWithActions from "../../text-field-with-actions/text-field-with-actions"
import { useKooptianPrefs, useUpdateKooptianPrefs } from "../../../lib/data/kooptian-ops"
import { useLoadingEffect } from "../../../lib/loading/loading-context"
import { KooptianPrefs } from "../../../entity/kooptian-prefs"
import Gh from "../../grid/gh"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"

const useStyles = makeStyles((theme: Theme) => ({
  logoTextField: {},
  logoContainer: {
    width: theme.spacing() * 25,
    height: theme.spacing() * 20,
  },
}))

const BrandingView: FunctionComponent = () => {
  const classes = useStyles()
  const updatePrefs = useUpdateKooptianPrefs()
  const { data: prefs } = useKooptianPrefs()
  const [logo, setLogo] = useState(prefs?.invoices.logo || "")
  const [cacheBuster, setCacheBuster] = useState(Date.now())
  const [logoError, setLogoError] = useState(false)
  useLoadingEffect("branding-view", !prefs, [!prefs])
  const startInEditModeAndGrabFocus = !!window && window.location.hash === "#logo"

  if (!prefs) {
    return <span />
  }
  const onSave = async (logo: string) => {
    if (!prefs) {
      return
    }
    const newPrefs: KooptianPrefs = { ...prefs, invoices: { ...prefs.invoices, logo } }
    await updatePrefs(newPrefs)
    setLogoError(false)
    setLogo(logo)
    setCacheBuster(Date.now())
  }

  return (
    <Card>
      <CardHeader title={"Branding"} />
      <CardContent>
        <Gv spacious>
          <Gh left>
            <span />
            <span />
            <Typography variant={"h6"}>Invoice Logo</Typography>
          </Gh>
          <Gv noStretch>
            <div className={classes.logoContainer} id={"oh-noes"}>
              {logoError || !logo ? (
                <img
                  src={"missing_logo.jpg"}
                  alt={"missing invoice logo"}
                  style={{ maxWidth: "100%", maxHeight: "100%" }}
                />
              ) : (
                <img
                  src={`${logo}?${cacheBuster}`}
                  alt={"your invoice logo"}
                  style={{ maxWidth: "100%", maxHeight: "100%" }}
                  onError={() => setLogoError(true)}
                />
              )}
            </div>
          </Gv>
          <Gh>
            <TextFieldWithActions
              defaultValue={logo}
              onSave={onSave}
              textFieldProps={{
                placeholder: "https://yoursite.com/logo.jpg",
                className: classes.logoTextField,
              }}
              helperMessage={"Specify an image to include in your invoices."}
              startInEditModeAndGrabFocus={startInEditModeAndGrabFocus}
            />
          </Gh>
        </Gv>
      </CardContent>
    </Card>
  )
}

const SettingsPage: React.FunctionComponent = () => {
  return (
    <Layout restricted={true}>
      <Gv spacious>
        <BrandingView />
        <span />
        <IntegrationAccountingView firstTime={false} />
        <span />
        <IntegrationVerifyView asSettings />
      </Gv>
    </Layout>
  )
}

export default SettingsPage
