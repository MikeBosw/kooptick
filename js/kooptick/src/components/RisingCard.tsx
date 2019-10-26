import React from "react";
import {Card} from "@material-ui/core";
import {CardProps} from "@material-ui/core/Card";

interface RisingCardProps {
  readonly children?: React.ReactNode | readonly React.ReactNode[];
}

interface RisingCardState {
  hovering: boolean;
}

export class RisingCard extends React.Component<RisingCardProps & CardProps, RisingCardState> {
  state = {hovering: false};

  onMouseOver = () => this.setState({hovering: true});

  onMouseOut = () => this.setState({hovering: false});

  render() {
    const {children} = this.props;
    const {hovering} = this.state;
    return (
        <Card
            elevation={hovering ? 12 : 0}
            onMouseOver={this.onMouseOver}
            onMouseOut={this.onMouseOut}
            {...this.props}
        >
          {children}
        </Card>
    );
  }
}