import { createMuiTheme } from "@material-ui/core/styles"
import red from "@material-ui/core/colors/red"

export const MIDPOINT_COLOR = "#905896"

// Create a theme instance.
const theme = createMuiTheme({
  palette: {
    primary: {
      main: "#4352a9",
    },
    secondary: {
      main: "#dd5d82",
    },
    error: {
      main: red.A400,
    },
    background: {
      default: "#fff",
    },
  },
})

export default theme
