import React, { MouseEventHandler } from "react"
import { Link as MuiLink, Theme } from "@material-ui/core"
import Link from "next/link"
import { makeStyles } from "@material-ui/core/styles"

const styles = (theme: Theme) => ({
  ktLink: {
    cursor: "pointer",
    fontWeight: 500,
  },
  ktLinkLoading: {
    cursor: "wait",
    fontWeight: 500,
    color: theme.palette.grey.A400,
  },
})

const useStyles = makeStyles(styles)

const KtLink: React.FunctionComponent<{
  href: string
  onClick?: MouseEventHandler
  loading: boolean
}> = ({ href, onClick, children, loading = false }) => {
  const classes = useStyles()
  return (
    <span className={loading ? classes.ktLinkLoading : classes.ktLink}>
      <Link href={href}>
        <MuiLink
          underline={loading ? "none" : "hover"}
          onClick={loading ? undefined : onClick}
          className={loading ? classes.ktLinkLoading : classes.ktLink}
        >
          {children}
        </MuiLink>
      </Link>
    </span>
  )
}

export default KtLink
