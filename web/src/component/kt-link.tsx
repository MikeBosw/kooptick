import React, { CSSProperties, MouseEventHandler } from "react"
import { Button, ButtonProps, Link as MuiLink, Theme } from "@material-ui/core"
import Link from "next/link"
import { makeStyles } from "@material-ui/core/styles"
import { joinTheTruthy } from "../lib/text/text"

const styles = (theme: Theme) => ({
  ktLink: {
    cursor: "pointer",
    fontWeight: 500,
  },
  primary: {
    color: theme.palette.primary.main,
  },
  secondary: {
    color: theme.palette.secondary.main,
  },
  ktLinkLoading: {
    cursor: "wait",
    fontWeight: 500,
    color: theme.palette.grey.A400,
  },
})

const useStyles = makeStyles(styles)

type KtLinkProps = {
  href: string
  onClick?: MouseEventHandler
  loading?: boolean
  color?: "primary" | "secondary"
  style?: CSSProperties
}

export const KtLinkButton: React.FunctionComponent<KtLinkProps & ButtonProps> = ({
  href,
  onClick,
  children,
  color,
  loading,
  style,
  ...other
}) => {
  const classes = useStyles()
  return (
    <span style={style} className={loading ? classes.ktLinkLoading : classes.ktLink}>
      <Link href={href}>
        <Button
          onClick={loading ? undefined : onClick}
          color={color || "primary"}
          className={loading ? classes.ktLinkLoading : classes.ktLink}
          {...other}
        >
          {children}
        </Button>
      </Link>
    </span>
  )
}

export const KtLink: React.FunctionComponent<KtLinkProps> = ({
  href,
  onClick,
  children,
  color,
  loading,
  style,
}) => {
  const classes = useStyles()
  const className = loading
    ? classes.ktLinkLoading
    : joinTheTruthy([classes.ktLink, color === "secondary" ? classes.secondary : classes.primary])
  return (
    <span style={style} className={className}>
      <Link href={href}>
        <MuiLink
          underline={loading ? "none" : "hover"}
          onClick={loading ? undefined : onClick}
          color={color || "primary"}
          className={className}
        >
          {children}
        </MuiLink>
      </Link>
    </span>
  )
}
