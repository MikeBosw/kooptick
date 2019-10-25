import React from 'react'
import {Layout} from '../components/Layout'
import {withStyles} from '@material-ui/core/styles';
import {SignUpForm} from "../components/SignUpForm";

const styles = (theme: any) => ({

});

export const IndexPage = () => (
  <>
    <SignUpForm/>
  </>
);

const LayoutIndexPage = () => (
  <Layout>
    <IndexPage />
  </Layout>
);

export default withStyles(styles)(LayoutIndexPage)
