import React from 'react'
import {Theme, withStyles} from '@material-ui/core/styles';
import SignInOrUpForm from "../components/SignInOrUpForm";
import {Layout} from "../components/Layout";

const styles = (_: Theme) => ({
  appPage: {}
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
        <Layout>
          <div className={classes.appPage}>
            <SignInOrUpForm redirect={"/app/welcome"}/>
          </div>
        </Layout>
    );
  }
}

export default withStyles(styles)(AppPage)
