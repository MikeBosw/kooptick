import React from 'react'
import {Theme, withStyles} from '@material-ui/core/styles';
import {Layout} from "../components/Layout";
import {Router} from '@reach/router';
import {Container} from "@material-ui/core";
import {RisingCard} from "../components/RisingCard";
import {SpaghettiConsumer} from "../containers/Spaghetti";
import SignInOrUpForm from "../components/SignInOrUpForm";
import {SignOut} from "../components/SignOut";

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
          {(spaghetti) => (
              <Container>
                <RisingCard>
                  Hi there, {spaghetti!.authState.userInfo!.username}.
                </RisingCard>
              </Container>
          )}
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
            <SpaghettiConsumer>
              {(spaghetti) => (
                  <Router basepath={"app"}>
                    {
                      !(spaghetti!.signedIn()) ? (
                          <SignInOrUpForm default redirect={"welcome"}/>
                      ) : (
                          [
                              <Welcome key={"welcome"} path={"welcome"}/>,
                              <SignOut key={"signout"} redirect={"welcome"} path={"signout"}/>
                          ]
                      )
                    }
                  </Router>
              )}
            </SpaghettiConsumer>
          </div>
        </Layout>
    );
  }
}

export default withStyles(styles)(AppPage)
