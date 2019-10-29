import React from 'react'
import {Layout} from '../components/Layout'
import {Theme, withStyles} from '@material-ui/core/styles';
import {withSpaghetti, WithSpaghetti} from "../containers/Spaghetti";
import {RisingCard} from "../components/RisingCard";
import {Container, Grid, Typography} from "@material-ui/core";

const styles = (_: Theme) => ({
  indexPage: {}
});

interface IndexPageProps {
  readonly classes: any
}

interface IndexPageState {
  currentPage: string
}

class IndexPage extends React.Component<IndexPageProps & WithSpaghetti, IndexPageState> {
  render() {
    const {classes} = this.props;
    return (
        <Layout>
          <div className={classes.indexPage}>
            <Container maxWidth="xs" className={classes.signInContainer}>
              <RisingCard>
                <Grid container direction="column" justify="center" alignItems="center">
                  <Typography>This is an empty welcome page.</Typography>
                </Grid>
              </RisingCard>
            </Container>
          </div>
        </Layout>
    );
  }
}

const indexPage: React.FunctionComponent<IndexPageProps> = withSpaghetti(IndexPage);

export default withStyles(styles)(indexPage);
