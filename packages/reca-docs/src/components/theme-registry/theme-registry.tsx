"use client";

import type { JSX, ReactNode } from "react";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { theme } from "../../theme.js";

interface IProps {
    readonly children: ReactNode;
}

export const ThemeRegistry = ({ children }: IProps): JSX.Element => (
    <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
    </ThemeProvider>
);
