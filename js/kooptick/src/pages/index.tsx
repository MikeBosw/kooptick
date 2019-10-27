import React from 'react'
import {Layout} from '../components/Layout'
import {Theme, withStyles} from '@material-ui/core/styles';
import SignInOrUpForm from "../components/SignInOrUpForm";

const styles = (_: Theme) => ({
  indexPage: {}
});

interface IndexPageProps {
  readonly classes: any
}

interface IndexPageState {
  currentPage: string
}

class IndexPage extends React.Component<IndexPageProps, IndexPageState> {
  render() {
    const {classes} = this.props;
    return (
        <Layout>
          <div className={classes.indexPage}>
            <SignInOrUpForm redirect={"/"}/>
          </div>
        </Layout>
    );
  }
}

export default withStyles(styles)(IndexPage)
