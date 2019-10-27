import React, {MouseEvent} from "react";
import {
  Container,
  FormGroup,
  Grid,
  TextField,
  Theme,
  Typography,
  withStyles
} from "@material-ui/core";
import {withSpaghetti} from "../containers/Spaghetti";
import {Spaghetti} from "../services/spaghetti";
import Button from "@material-ui/core/Button";
import {RisingCard} from "./RisingCard";
import {UserInfo} from "../services/auth";
import {Link} from "@reach/router"
import {AuthPath} from "../navigation/Navigation";


const styles = (theme: Theme) => ({
  signUpContainer: {
    paddingTop: theme.spacing() * 4,
  },
  signUpForm: {
    paddingTop: theme.spacing() * 2,
    paddingBottom: theme.spacing() * 2
  },
  signUpFormTitle: {
    marginBottom: theme.spacing(),
  },
  signUpCtrl: {
    margin: theme.spacing(),
    width: theme.spacing() * 30,
  },
  signUpButton: {
    margin: theme.spacing() * 2
  },
});

interface WithSpaghetti {
  readonly spaghetti: Spaghetti;
}

interface SignUpFormProps {
  readonly path?: string;
  readonly default?: boolean;
  readonly classes: any;
  readonly onSuccess: (userInfo: UserInfo) => any;
  readonly onFailure?: (message: string) => any;
}

interface SignUpFormState {
  email: string;
  password1: string;
  password2: string;
}

class SignUpFormUnstyled extends React.Component<SignUpFormProps & WithSpaghetti, SignUpFormState> {
  constructor(props: Readonly<SignUpFormProps & WithSpaghetti>) {
    super(props);
    this.onClick = this.onClick.bind(this);
  }

  onClick(evt: MouseEvent) {
    evt.preventDefault();
    const {auth} = this.props.spaghetti;
    const {onSuccess, onFailure} = this.props;
    const {email, password1, password2} = this.state;
    if (password1 != password2) {
      throw new Error("Passwords don't match.")
    }
    auth.signUp(email, password1).then(userInfo => {
      onSuccess(userInfo)
    }).catch(error => {
      // TODO: display the error.
      onFailure && onFailure(error)
    })
  }

  render() {
    const {classes} = this.props;
    return (
        <Container maxWidth="xs" className={classes.signUpContainer}>
          <RisingCard className={classes.signUpForm}>
            <Grid
                container
                direction="column"
                justify="center"
                alignItems="center"
            >
              <Typography className={classes.signUpFormTitle}
                          variant={"body1"}>
                Create a Kooptick account.
              </Typography>
              <FormGroup>
                <TextField className={classes.signUpCtrl} placeholder={"Email"}
                           autoFocus={true}
                           onChange={evt => this.setState({email: evt.target.value})}/>
                <TextField className={classes.signUpCtrl} placeholder={"Password"} type={"password"}
                           onChange={evt => this.setState({password1: evt.target.value})}/>
                <TextField className={classes.signUpCtrl} placeholder={"Confirm Password"}
                           type={"password"}
                           onChange={evt => this.setState({password2: evt.target.value})}/>
                <Grid container direction={"column"} alignItems={"center"} justify={"center"}>
                  <Button className={classes.signUpButton} color={"secondary"} variant={'contained'}
                          onClick={this.onClick}>
                    Sign Up
                  </Button>
                  <Typography variant={"body2"}>
                    or <Link to={AuthPath.SIGN_IN} >Log In</Link>
                  </Typography>
                </Grid>
              </FormGroup>
            </Grid>
          </RisingCard>
        </Container>
    );
  }
}

// for some reason this type hint is needed to let users of SignUpForm omit the spaghetti arg.
const SignUpFormWithSpaghetti: React.FunctionComponent<SignUpFormProps> = withSpaghetti(SignUpFormUnstyled);

export const SignUpForm = withStyles(styles)(SignUpFormWithSpaghetti);