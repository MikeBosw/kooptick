import React from "react";
import {Card} from "@material-ui/core";
import {CardProps} from "@material-ui/core/Card";

interface RisingCardProps {
  readonly children?: React.ReactNode | readonly React.ReactNode[];
  readonly onHover?: (isHovering: boolean) => void;
}

interface RisingCardState {
  hovering: boolean;
}

export class RisingCard extends React.Component<RisingCardProps & CardProps, RisingCardState> {
  state = {hovering: false};

  onMouseOver = () => {
    const {onHover} = this.props;
    if (onHover) {
      onHover(true);
    }
    return this.setState({hovering: true});
  };

  onMouseOut = () => {
    const {onHover} = this.props;
    if (onHover) {
      onHover(false);
    }
    return this.setState({hovering: false});
  };

  render() {
    const {children} = this.props;
    const {hovering} = this.state;
    const cardProps = {...this.props};
    delete cardProps.onHover;
    return (
        <Card
            elevation={hovering ? 12 : 0}
            onMouseOver={this.onMouseOver}
            onMouseOut={this.onMouseOut}
            {...cardProps}
        >
          {children}
        </Card>
    );
  }
}