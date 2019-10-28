import React from 'react'
import {Theme, withStyles} from '@material-ui/core/styles';
import {Layout} from "../components/Layout";
import {navigate, Router} from '@reach/router';
import {SignUpForm} from "../components/SignUpForm";
import {AuthPath} from "../navigation/Navigation";
import {UserInfo} from "../services/auth";
import {SignInForm} from "../components/SignInForm";
import {Container} from "@material-ui/core";
import {RisingCard} from "../components/RisingCard";
import {SpaghettiConsumer} from "../containers/Spaghetti";

const styles = (_: Theme) => ({
  appPage: {}
});

interface AppPageProps {
  readonly classes: any
}

interface AppPageState {
  currentPage: string
}

interface WelcomeProps {
  readonly children?: React.ReactNode | readonly React.ReactNode[]
  readonly path: string;
}

class Welcome extends React.Component<WelcomeProps, {}> {

  constructor(props: Readonly<WelcomeProps>) {
    super(props);
  }

  render() {
    // const {children} = this.props;
    return (
        <SpaghettiConsumer>
          {(spaghetti) => (<Container>
            <RisingCard>
              Hi there, {spaghetti!.authState.userInfo!.username}.
            </RisingCard>
          </Container>)}
        </SpaghettiConsumer>
    );
  }
}

class AppPage extends React.Component<AppPageProps, AppPageState> {
  render() {
    const {classes} = this.props;
    return (
        <Layout>
          <div className={classes.appPage}>
            <Router>
              <Welcome path={"/app/welcome"}/>
              <SignUpForm
                  default={true}
                  path={AuthPath.SIGN_UP}
                  onFailure={(error: string) => console.error(error)}
                  onSuccess={(_: UserInfo) => {
                    navigate("/app/welcome").then()
                  }}/>
              <SignInForm
                  path={AuthPath.SIGN_IN}
                  onFailure={(error: string) => console.error(error)}
                  onSuccess={(_: UserInfo) => {
                    navigate("/app/welcome").then()
                  }}/>
            </Router>
          </div>
        </Layout>
    );
  }
}

export default withStyles(styles)(AppPage)
