import { createTheme } from "@mui/material/styles"
import { red } from "@mui/material/colors"

export const MIDPOINT_COLOR = "#905896"

// Create a theme instance.
const theme = createTheme({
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
  components: {
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginLeft: 0,
          marginRight: 0,
        },
      },
    },
  },
})

export default theme
