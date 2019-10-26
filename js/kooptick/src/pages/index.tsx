import React from 'react'
import {Layout} from '../components/Layout'
import {Theme, withStyles} from '@material-ui/core/styles';
import {SignUpForm} from "../components/SignUpForm";
import {UserInfo} from "../services/auth";

const styles = (theme: Theme) => ({
  indexPage: {
    backgroundImage: `linear-gradient(to bottom, ${theme.palette.secondary.light}, ${theme.palette.primary.light}, ${theme.palette.secondary.dark})`,
    height: '100vh',
  }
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
        <div className={classes.indexPage}>
          <Layout>
            <SignUpForm
                onFailure={(error: string) => console.error(error)}
                onSuccess={(userInfo: UserInfo) => console.log(userInfo)}/>
          </Layout>
        </div>
    );
  }
}

export default withStyles(styles)(IndexPage)
