import {RisingCard} from "./RisingCard";
import {Container, createStyles, Grid, Theme, Typography, withStyles} from "@material-ui/core";
import React from "react";

const styles = (theme: Theme) => createStyles({

});

const RegisterListingsCountRaw = ({classes}: {classes: any}) => (
    <Container maxWidth="sm" className={classes.registerContainer}>
      <RisingCard className={classes.registerForm}>
        <Grid
            container
            direction="column"
            justify="center"
            alignItems="center"
        >
          <Typography>How many properties do you manage?</Typography>
        </Grid>
      </RisingCard>
    </Container>
);

export const RegisterListingsCount = withStyles(styles)(RegisterListingsCountRaw);