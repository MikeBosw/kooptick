import React, { CSSProperties, MouseEventHandler } from "react"
import { Link as MuiLink, Theme } from "@material-ui/core"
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
  linkStyle?: CSSProperties
  linkClassName?: string
  newTab?: boolean
  doNotPreventDefault?: boolean
}

export const KtLink: React.FunctionComponent<KtLinkProps> = ({
  href,
  onClick,
  doNotPreventDefault,
  children,
  color,
  loading,
  linkClassName,
  style,
  linkStyle,
  newTab,
}) => {
  const classes = useStyles()
  const className = loading
    ? classes.ktLinkLoading
    : joinTheTruthy([classes.ktLink, color === "secondary" ? classes.secondary : classes.primary])
  const onClickIfNoSpecialKey: MouseEventHandler = (evt) => {
    // propagation is what lets Next initiate a transition.
    // default behavior is what lets the browser initiate a transition.
    if (evt.metaKey || evt.altKey || evt.ctrlKey) {
      // in this case, the Kooptian is attempting to open a new window/tab.
      // do not let Next change the current page's location. (stop propagation.)
      evt.stopPropagation()
      return
    } else if (onClick && !doNotPreventDefault) {
      // in this case, the Kooptian is doing a vanilla click, in which case Next should control it
      // ...and the browser should not. (prevent default.)
      evt.preventDefault()
    }
    if (onClick) {
      onClick(evt)
    }
  }
  return (
    <span style={style} className={className}>
      <Link href={href}>
        <MuiLink
          underline={loading ? "none" : "hover"}
          onClick={loading ? undefined : onClickIfNoSpecialKey}
          color={color || "primary"}
          className={`${className} ${linkClassName}`}
          href={href}
          target={newTab ? "_blank" : undefined}
          style={linkStyle}
        >
          {children}
        </MuiLink>
      </Link>
    </span>
  )
}
