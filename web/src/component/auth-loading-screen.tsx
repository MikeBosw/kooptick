import React from "react"
import { Backdrop, Card, Container, Fade, Grid, Modal, Typography } from "@material-ui/core"
import { Theme } from "@material-ui/core/styles"
import { makeStyles } from "@material-ui/styles"
import { useAuth } from "../lib/auth/auth-context"

const useStyles = makeStyles((theme: Theme) => ({
  noOutline: {
    outlineStyle: "none",
  },
  alertContainer: {
    top: "15vh",
    bottom: "15vh",
    outlineStyle: "none",
  },
  alertCardGrid: {
    height: "100%",
  },
  alertCard: {
    background: "transparent",
    color: theme.palette.primary.contrastText,
    height: "15vh",
    border: 0,
  },
}))

export const AuthLoadingScreen: React.FunctionComponent<{ title: string; loading: boolean }> = ({
  title,
  loading,
}) => {
  const classes = useStyles()
  const authState = useAuth()
  let open: boolean, text: string
  if (authState.pending || loading) {
    open = true
    text = title
  } else {
    open = false
    text = ""
  }
  return (
    <Modal
      open={open}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade in={open} timeout={200}>
        <Container
          maxWidth={"sm"}
          className={classes.alertContainer}
          style={{ position: "relative" }}
        >
          <div tabIndex={-1} className={classes.noOutline}>
            <Card className={classes.alertCard} elevation={0}>
              <Grid
                className={classes.alertCardGrid}
                container
                direction="column"
                justify="center"
                alignItems="center"
                spacing={1}
              >
                <Typography variant={"h3"}>{text}</Typography>
              </Grid>
            </Card>
          </div>
        </Container>
      </Fade>
    </Modal>
  )
}
