import React from 'react'
import {Box, createStyles, Theme, Typography, withStyles} from "@material-ui/core";

interface HeaderProps {
  readonly title: string
  readonly classes: any
}

const styles = (theme: Theme) => (createStyles({
  signUpForm: {
    border: '1px solid',
    padding: theme.spacing() * 3
  },
  signUpCtrl: {
    margin: theme.spacing(),
    width: theme.spacing() * 30,
  },
  signUpButton: {
    margin: theme.spacing() * 2
  },
  header: {
    textAlign: 'center',
    marginTop: theme.spacing() * 2,
    marginBottom: theme.spacing() * 4,
  },
  headerText: {
    fontFamily: 'Modak'
  },
}));


const HeaderUnstyled = ({classes, title}: HeaderProps) => (
    <Box className={classes.header}>
      <Typography className={classes.headerText} variant={'h2'} color={"secondary"}>
        {title}
      </Typography>
    </Box>
);

export const Header = withStyles(styles)(HeaderUnstyled);