import {navigate, Router} from "@reach/router";
import {SignUpForm} from "./SignUpForm";
import {UserInfo} from "../services/auth";
import {SignInForm} from "./SignInForm";
import React from "react";
import {Container} from "@material-ui/core";
import {AuthPath} from "../navigation/Navigation";

interface SignInOrUpProps {
  redirect: string;
  default?: boolean;
}

interface SignInOrUpState {
}

export default class SignInOrUpForm extends React.Component<SignInOrUpProps, SignInOrUpState> {
  render() {
    const {redirect} = this.props;
    return (
        <Container>
          <Router>
            <SignUpForm
                default={true}
                path={AuthPath.SIGN_UP}
                onFailure={(error: string) => console.error(error)}
                onSuccess={(_: UserInfo) => {
                  navigate(redirect).then()
                }}/>
            <SignInForm
                path={AuthPath.SIGN_IN}
                onFailure={(error: string) => console.error(error)}
                onSuccess={(_: UserInfo) => {
                  navigate(redirect).then()
                }}/>
          </Router>
        </Container>
    )
  }
}