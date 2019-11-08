import React from 'react'
import { Card, StyledComponentProps, Theme, withStyles } from '@material-ui/core'
import { CardProps } from '@material-ui/core/Card'

const styles = (theme: Theme) => ({
  risingCard: {
    minWidth: theme.spacing() * 36
  }
})

interface RisingCardProps {
  readonly children?: React.ReactNode | readonly React.ReactNode[]
  readonly onHover?: (isHovering: boolean) => void
}

interface RisingCardState {
  hovering: boolean
}

class RisingCardRaw extends React.Component<
  RisingCardProps & CardProps & StyledComponentProps,
  RisingCardState
> {
  state = { hovering: false }

  onMouseOver = () => {
    const { onHover } = this.props
    if (onHover) {
      onHover(true)
    }
    return this.setState({ hovering: true })
  }

  onMouseOut = () => {
    const { onHover } = this.props
    if (onHover) {
      onHover(false)
    }
    return this.setState({ hovering: false })
  }

  render() {
    const { children, classes } = this.props
    const { hovering } = this.state
    const cardProps = { ...this.props }
    delete cardProps.onHover
    delete cardProps.classes
    return (
      <div className={classes!.risingCard}>
        <Card
          elevation={hovering ? 12 : 0}
          onMouseOver={this.onMouseOver}
          onFocus={this.onMouseOver}
          onMouseOut={this.onMouseOut}
          onBlur={this.onMouseOut}
          {...cardProps}
        >
          {children}
        </Card>
      </div>
    )
  }
}

export const RisingCard = withStyles(styles)(RisingCardRaw)
