import React from "react";
import {Card, Container, Grid, TextField, Theme, withStyles} from "@material-ui/core";
import {withSpaghetti} from "../containers/Spaghetti";
import {Spaghetti} from "../services/spaghetti";
import Button from "@material-ui/core/Button";


const styles = (theme: Theme) => ({
  signUpForm: {
    backgroundColor: '#FFF8FF',
    paddingTop: theme.spacing() * 4,
    paddingBottom: theme.spacing() * 2
  },
  signUpCtrl: {
    margin: theme.spacing(),
    width: theme.spacing() * 30,
  },
  signUpButton: {
    margin: theme.spacing() * 2
  },
});

interface SignUpFormProps {
  readonly spaghetti: Spaghetti;
  readonly classes: any;
}

interface SignUpFormState {

}


interface RisingCardProps {
  readonly children?: React.ReactNode | readonly React.ReactNode[];
  readonly classes: any;
}

interface RisingCardState {
  hovering: boolean;
}

class RisingCardUnstyled extends React.Component<RisingCardProps, RisingCardState> {
  state = {hovering: false};

  onMouseOver = () => this.setState({hovering: true});

  onMouseOut = () => this.setState({hovering: false});

  render() {
    const {children, classes} = this.props;
    const {hovering} = this.state;
    return (
        <Card className={classes.signUpForm} elevation={hovering ? 6 : 0}
              onMouseOver={this.onMouseOver}
              onMouseOut={this.onMouseOut}
        >
          {children}
        </Card>
    );
  }
}

const RisingCard = withStyles(styles)(RisingCardUnstyled)

class SignUpFormUnstyled extends React.Component<SignUpFormProps, SignUpFormState> {
  render() {
    const {classes} = this.props;
    return (
        <Container maxWidth="xs">
          <RisingCard>
            <Grid
                container
                direction="column"
                justify="center"
                alignItems="center"
            >
              <TextField className={classes.signUpCtrl} placeholder={"Email"}/>
              <TextField className={classes.signUpCtrl} placeholder={"Password"} type={"password"}/>
              <TextField className={classes.signUpCtrl} placeholder={"Confirm Password"}
                         type={"password"}/>
              <Button className={classes.signUpButton} color={"primary"} variant={'contained'}>Sign
                Up</Button>
            </Grid>
          </RisingCard>
        </Container>
    );
  }
}

export const SignUpForm = withStyles(styles)(withSpaghetti(SignUpFormUnstyled));