import React from 'react'
import {Layout} from '../components/Layout'
import {Theme, withStyles} from '@material-ui/core/styles';
import {SignUpForm} from "../components/SignUpForm";
import {UserInfo} from "../services/auth";
import {SignInForm} from "../components/SignInForm";
import {Router} from "@reach/router";

const styles = (theme: Theme) => ({
  indexPage: {
    backgroundImage: `linear-gradient(to bottom, ${theme.palette.secondary.light}, ${theme.palette.primary.light}, ${theme.palette.secondary.dark})`,
    height: '100vh',
  }
});

interface AppPageProps {
  readonly classes: any
}

interface AppPageState {
  currentPage: string
}

class AppPage extends React.Component<AppPageProps, AppPageState> {
  render() {
    const {classes} = this.props;
    return (
        <div className={classes.indexPage}>
          <Layout>
            <Router>
              <SignUpForm
                  path={'/app/signup'}
                  onFailure={(error: string) => console.error(error)}
                  onSuccess={(userInfo: UserInfo) => console.log(userInfo)}/>
              <SignInForm
                  path={'/app/signin'}
                  onFailure={(error: string) => console.error(error)}
                  onSuccess={(userInfo: UserInfo) => console.log(userInfo)}/>
            </Router>
          </Layout>
        </div>
    );
  }
}

export default withStyles(styles)(AppPage)
