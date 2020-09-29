import React, { MouseEventHandler } from "react"
import { Link as MuiLink, Theme } from "@material-ui/core"
import Link from "next/link"
import { makeStyles } from "@material-ui/core/styles"

const styles = (_: Theme) => ({
  ktLink: {
    cursor: "pointer",
    fontWeight: 500,
  },
})

const useStyles = makeStyles(styles)

const KtLink: React.FunctionComponent<{ href: string; onClick?: MouseEventHandler }> = ({
  href,
  onClick,
  children,
}) => {
  const classes = useStyles()
  return (
    <Link href={href}>
      <MuiLink onClick={onClick} className={classes.ktLink}>
        {children}
      </MuiLink>
    </Link>
  )
}

export default KtLink
