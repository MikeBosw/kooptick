import React, { FunctionComponent, useEffect, useState } from "react"
import {
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Collapse,
  FormHelperText,
  Theme,
  Typography,
} from "@material-ui/core"
import Gv from "../../grid/gv"
import Gh from "../../grid/gh"
import { makeStyles } from "@material-ui/core/styles"
import WithKtgResult from "../../stream-view/stream-view"
import ContainedTextButton from "../../contained-text-button"
import { isMobile } from "../../../lib/env/env"
import { useAlerts } from "../../../lib/alerts/alerts-context"
import { BlobStorage, useBlobStorage } from "../../../lib/data/blob-storage-ops"

const useStyles = makeStyles((theme: Theme) => ({
  logoTextField: {},
  logoContainer: {
    textAlign: "center",
    width: theme.spacing() * 25,
    height: theme.spacing() * 20,
    border: "solid 1px",
  },
  logoSubContainer: {
    marginTop: theme.spacing() * 7,
  },
}))

const BrandingViewWithPrefs: FunctionComponent<{ data: BlobStorage }> = ({ data: blobStorage }) => {
  const classes = useStyles()
  const { alerter } = useAlerts()
  const [logoLoadError, setLogoLoadError] = useState(false)
  const [file, setFile] = useState<File>()
  const [errorMessage, setErrorMessage] = useState("")
  const [needToUpload, setNeedToUpload] = useState(false)
  const [needToDownload, setNeedToDownload] = useState(true)

  useEffect(() => {
    if (!needToDownload) {
      return
    }
    const timeout = setTimeout(
      () =>
        fetch(blobStorage.download_url, { cache: "reload" })
          .then((res) => console.log("re-downloaded image:", res))
          .catch((err) => console.log("failed to re-download image:", err))
          .finally(() => setNeedToDownload(false)),
      1000
    )
    return () => clearTimeout(timeout)
  }, [needToDownload])

  useEffect(() => {
    if (!needToUpload || !file || !blobStorage) {
      return
    }
    const formData = new FormData()
    formData.append("file", file)
    console.log("uploading file", file)
    fetch(blobStorage.upload_url, {
      method: "PUT",
      headers: { "x-goog-content-length-range": "0,6291456" },
      body: file,
      credentials: "omit",
    })
      .then((res) => {
        console.log("upload success:", res)
        setFile(undefined)
        setNeedToDownload(true)
      })
      .catch((err) => {
        alerter.tellAdmin("failed to set logo", "Kooptian was unable to upload logo image", err)
        console.error("got error:", err)
        setLogoLoadError(true)
        setErrorMessage("Could not upload. Please try again or email support@kooptick.com.")
      })
      .finally(() => {
        setNeedToUpload(false)
      })
  }, [needToUpload, file, blobStorage])

  return (
    <Card>
      <CardHeader title={"Branding"} />
      <CardContent>
        <Gv spacious>
          <Gh>
            <Typography variant={"h6"}>Invoice Logo</Typography>
          </Gh>
          <Gv noStretch>
            <span>
              <div className={classes.logoContainer} id={"oh-noes"}>
                {needToUpload ? (
                  <div className={classes.logoSubContainer}>
                    <CircularProgress variant={"indeterminate"} color={"secondary"} />
                  </div>
                ) : logoLoadError || !blobStorage?.download_url ? (
                  <img
                    src={"missing_logo.jpg"}
                    alt={"missing invoice logo"}
                    style={{ maxWidth: "100%", maxHeight: "100%" }}
                  />
                ) : (
                  <img
                    src={blobStorage.download_url}
                    alt={"your invoice logo"}
                    style={{ maxWidth: "100%", maxHeight: "100%" }}
                    onError={() => setLogoLoadError(true)}
                  />
                )}
              </div>
            </span>
          </Gv>
          <Gh>
            <Typography variant={"body2"}>
              Here you can upload a logo from your {isMobile() ? "device" : "computer"} to be
              displayed in your invoices.
            </Typography>
          </Gh>
          <Gh>
            <ContainedTextButton size={"small"} component={"label"}>
              Upload
              <input
                name={"file"}
                type={"file"}
                accept={"image/jpeg,image/gif,image/bmp,image/png"}
                hidden
                onChange={(i) => {
                  const files = i.target?.files
                  if (!files) {
                    return
                  }
                  const file = files[0]
                  if (!file) {
                    return
                  }
                  if (file.size > 6291456) {
                    setLogoLoadError(true)
                    setErrorMessage("This file is too large. It must be 6 megabytes or smaller.")
                  } else {
                    setErrorMessage("")
                    setLogoLoadError(false)
                    setFile(file)
                    setNeedToUpload(true)
                  }
                }}
              />
            </ContainedTextButton>
          </Gh>
          <Gh>
            <Collapse in={!!errorMessage}>
              <FormHelperText error={!!errorMessage}>{errorMessage}</FormHelperText>
            </Collapse>
          </Gh>
        </Gv>
      </CardContent>
    </Card>
  )
}

const BrandingView: FunctionComponent = () => {
  return <WithKtgResult useStream={useBlobStorage} component={BrandingViewWithPrefs} indelible />
}

export default BrandingView
