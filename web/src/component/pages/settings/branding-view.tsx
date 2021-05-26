import React, { FunctionComponent, useState } from "react"
import { useKooptianPrefs, useUpdateKooptianPrefs } from "../../../lib/data/kooptian-ops"
import { KooptianPrefs } from "../../../entity/kooptian-prefs"
import { Card, CardContent, CardHeader, Theme, Typography } from "@material-ui/core"
import Gv from "../../grid/gv"
import Gh from "../../grid/gh"
import TextFieldWithActions from "../../text-field-with-actions/text-field-with-actions"
import { makeStyles } from "@material-ui/core/styles"
import WithKtgResult from "../../stream-view/stream-view"

const useStyles = makeStyles((theme: Theme) => ({
  logoTextField: {},
  logoContainer: {
    width: theme.spacing() * 25,
    height: theme.spacing() * 20,
  },
}))

const BrandingViewWithPrefs: FunctionComponent<{ data: KooptianPrefs }> = ({ data: prefs }) => {
  const classes = useStyles()
  const updatePrefs = useUpdateKooptianPrefs()
  const [logo, setLogo] = useState(prefs.invoices.logo || "")
  const [cacheBuster, setCacheBuster] = useState(Date.now())
  const [logoError, setLogoError] = useState(false)
  // there is some heinous bug where the prefs suddenly become undefined once updated
  const startInEditModeAndGrabFocus = !!window && window.location.hash === "#logo"

  const onSave = async (logo: string) => {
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

const BrandingView: FunctionComponent = () => {
  const [prefs, setPrefs] = useState<KooptianPrefs | undefined>()
  return (
    <WithKtgResult
      useStream={useKooptianPrefs}
      component={BrandingViewWithPrefs}
      cache={{ set: setPrefs, get: () => prefs }}
    />
  )
}

export default BrandingView
