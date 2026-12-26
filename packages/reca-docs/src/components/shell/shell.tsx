"use client";

import {
    AppBar,
    Box,
    Collapse,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemText,
    Toolbar,
    Typography,
    useTheme
} from "@mui/material";
import {
    DRAWER_WIDTH,
    logoWrapper as LogoWrapper,
    mainContent as MainContent,
    navigationButton as NavigationButton,
    TOOLBAR_HEIGHT_DESKTOP,
    TOOLBAR_HEIGHT_MOBILE
} from "./shell.styles.js";
import { type INavGroup, navigation } from "../../navigation.js";
import { type JSX, type ReactNode, useState } from "react";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import GitHubIcon from "@mui/icons-material/GitHub";
import LayersIcon from "@mui/icons-material/Layers";
import Link from "next/link";
import MenuIcon from "@mui/icons-material/Menu";
import { Search } from "./search.js";
import { usePathname } from "next/navigation";

interface IShellProps {
    readonly children: ReactNode;
}

interface ISectionProps {
    readonly group: INavGroup;
    readonly open: boolean;
    readonly onToggle: () => void;
    readonly onNavigate: () => void;
}

const NavigationSection = ({ group, open, onToggle, onNavigate }: ISectionProps): JSX.Element => {
    const pathname = usePathname();
    const isActive = (path: string): boolean => pathname === path || pathname === `${path}/`;
    const heading = {
        fontWeight: 700,
        fontSize: "0.75rem",
        textTransform: "uppercase",
        letterSpacing: "0.065em",
        color: "text.secondary"
    };

    return (
        <Box>
            <ListItemButton onClick={onToggle} sx={{ py: 0.75, px: 2.5, color: "text.secondary" }}>
                <ListItemText primary={group.label} slotProps={{ primary: { sx: heading } }} />
                {open ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
            </ListItemButton>
            <Collapse in={open} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                    {group.items.map((item) => (
                        <Link key={item.path} href={item.path} style={{ textDecoration: "none", color: "inherit" }}>
                            <NavigationButton onClick={onNavigate} selected={isActive(item.path)}>
                                <ListItemText primary={item.label} slotProps={{ primary: { sx: { fontSize: "0.9rem" } } }} />
                            </NavigationButton>
                        </Link>
                    ))}
                </List>
            </Collapse>
        </Box>
    );
};

const Header = ({ onToggle }: { readonly onToggle: () => void }): JSX.Element => {
    const muiTheme = useTheme();
    const barStyle = {
        zIndex: muiTheme.zIndex.drawer + 1,
        backgroundColor: "#fff",
        color: "text.primary",
        boxShadow: "0 1px 0 #dfe6ef"
    };

    return (
        <AppBar position="fixed" sx={barStyle}>
            <Toolbar>
                <IconButton aria-label="Toggle navigation" edge="start" onClick={onToggle} sx={{ mr: 1, display: { md: "none" } }}>
                    <MenuIcon />
                </IconButton>
                <LogoWrapper>
                    <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
                        <LayersIcon color="primary" sx={{ fontSize: 28 }} />
                        <Typography variant="h6" noWrap sx={{ fontWeight: 800, letterSpacing: "-0.04em" }}>ReCA</Typography>
                        <Typography
                            variant="body2" noWrap
                            sx={{ color: "text.secondary", borderLeft: "1px solid #d5deea", pl: 1.5, display: { xs: "none", sm: "block" } }}
                        >
                            Documentation
                        </Typography>
                    </Link>
                </LogoWrapper>
                <Box sx={{ flexGrow: 1 }} />
                <Search />
                <IconButton
                    component="a"
                    aria-label="ReCA on GitHub"
                    href="https://github.com/LabEG/reca"
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: "text.primary" }}
                >
                    <GitHubIcon />
                </IconButton>
            </Toolbar>
        </AppBar>
    );
};

const useDrawerContent = (onNavigate: () => void): JSX.Element => {
    const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
        const initial: Record<string, boolean> = {};
        for (const group of navigation) {
            initial[group.label] = true;
        }
        return initial;
    });

    const handleSectionToggle = (label: string): void => {
        setOpenSections((prev) => ({ ...prev, [label]: !prev[label] }));
    };

    return (
        <Box sx={{ mt: { xs: TOOLBAR_HEIGHT_MOBILE, sm: TOOLBAR_HEIGHT_DESKTOP }, overflowY: "auto", py: 1 }}>
            <List component="nav" disablePadding>
                {navigation.map((group) => (
                    <NavigationSection
                        key={group.label}
                        group={group}
                        open={openSections[group.label]}
                        onToggle={() => handleSectionToggle(group.label)}
                        onNavigate={onNavigate}
                    />
                ))}
            </List>
        </Box>
    );
};

export const Shell = ({ children }: IShellProps): JSX.Element => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const handleDrawerToggle = (): void => {
        setMobileOpen((prev) => !prev);
    };
    const drawerContent = useDrawerContent(() => setMobileOpen(false));
    const paperStyle = { width: DRAWER_WIDTH, boxSizing: "border-box", bgcolor: "#f8fafd", scrollbarWidth: "thin" };

    return (
        <Box sx={{ display: "flex", overflow: "hidden" }}>
            <Header onToggle={handleDrawerToggle} />

            <Box component="nav" sx={{ display: { md: "none" } }}>
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{ keepMounted: true }}
                    slotProps={{ paper: { sx: paperStyle } }}
                >
                    {drawerContent}
                </Drawer>
            </Box>

            <Drawer
                variant="permanent"
                sx={{ display: { xs: "none", md: "block" }, width: DRAWER_WIDTH, flexShrink: 0 }}
                slotProps={{ paper: { sx: { ...paperStyle, borderRight: "1px solid #e1e7ef" } } }}
                open
            >
                {drawerContent}
            </Drawer>

            <MainContent>
                {children}
            </MainContent>
        </Box>
    );
};
