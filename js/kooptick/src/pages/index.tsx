import React from 'react'
import {Layout} from '../components/Layout'
import {Theme, withStyles} from '@material-ui/core/styles';
import {withSpaghetti, WithSpaghetti} from "../containers/Spaghetti";
import {RisingCard} from "../components/RisingCard";
import {Container, Grid, Typography} from "@material-ui/core";

const styles = (theme: Theme) => ({
  indexPage: {},
  landingContainer: {
    paddingTop: theme.spacing() * 4
  },
  landingCard: {
    paddingTop: theme.spacing() * 2,
    paddingBottom: theme.spacing() * 2,
    background: 'rgba(255, 255, 255, 0.15)',
  },
  landingCardHover: {
    paddingTop: theme.spacing() * 2,
    paddingBottom: theme.spacing() * 2,
    background: 'rgba(255, 255, 255, 0.25)',
  }
});

interface IndexPageProps {
  readonly classes: any
}

interface IndexPageState {
  hovering: boolean
}

class IndexPage extends React.Component<IndexPageProps & WithSpaghetti, IndexPageState> {
  state = {hovering: false};

  onHover = (isHovering: boolean) => this.setState({hovering: isHovering});

  render() {
    const {classes} = this.props;
    return (
        <Layout>
          <div className={classes.indexPage}>
            <Container maxWidth="sm" className={classes.landingContainer}>
              <RisingCard
                  onHover={this.onHover}
                  className={this.state.hovering ? classes.landingCardHover : classes.landingCard}>
                <Grid container direction="column" justify="center" alignItems="center">
                  <Typography variant={"h5"}>Do you manage one or more rental properties?</Typography>
                  <p/>
                  <Typography variant={"h5"}>Do you enjoy tallying each booking by hand?</Typography>
                  <p/>
                  <Typography variant={"h5"}>Do you love computing the taxes and fees?</Typography>
                </Grid>
              </RisingCard>
              <Grid container direction={"column"} justify={"center"} alignItems={"center"}>
                <p/>
                <p/>
                <Typography>Current solutions are clumsy. We are working on something <strong>better</strong>.</Typography>
                <p/>
                <p/>
                <Typography>That's all we can say for now, but keep an eye on this space :)</Typography>
              </Grid>
            </Container>
          </div>
        </Layout>
    );
  }
}

const indexPage: React.FunctionComponent<IndexPageProps> = withSpaghetti(IndexPage);

export default withStyles(styles)(indexPage);
