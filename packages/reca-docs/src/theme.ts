import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
    palette: {
        primary: {
            main: "#1768c4"
        },
        text: {
            primary: "#1c2a40",
            secondary: "#53657d"
        },
        background: {
            default: "#fff"
        }
    },
    typography: {
        fontFamily: "'Inter', system-ui, 'Segoe UI', sans-serif"
    }
});
