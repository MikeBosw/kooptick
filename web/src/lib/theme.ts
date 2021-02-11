import { createMuiTheme } from "@material-ui/core/styles"
import red from "@material-ui/core/colors/red"

export const MIDPOINT_COLOR = "#905896"

// Create a theme instance.
const theme = createMuiTheme({
  palette: {
    primary: {
      main: "#03727e",
    },
    secondary: {
      main: "#D52B0F",
    },
    error: {
      main: red.A400,
    },
    background: {
      default: "rgb(254, 253, 252)",
    },
  },
})

export default theme
