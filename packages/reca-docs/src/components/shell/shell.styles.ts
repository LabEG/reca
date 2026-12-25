import ListItemButton from "@mui/material/ListItemButton";
import styled from "@emotion/styled";

export const DRAWER_WIDTH = 280;

/* AppBar (Toolbar) height: 56px on xs, 64px on sm+ */
export const TOOLBAR_HEIGHT_MOBILE = "56px";
export const TOOLBAR_HEIGHT_DESKTOP = "64px";

export const mainContent = styled("main")`
    flex-grow: 1;
    /* min-width: 0 prevents flex child from overflowing its container */
    min-width: 0;
    max-width: 100%;
    overflow-x: hidden;
    padding: 40px 48px;
    margin-top: ${TOOLBAR_HEIGHT_DESKTOP};
    min-height: calc(100vh - ${TOOLBAR_HEIGHT_DESKTOP});

    /* Tablet: 600px – 899px */
    @media (min-width: 600px) and (max-width: 899px) {
        padding: 28px 32px;
    }

    /* Mobile: < 600px */
    @media (max-width: 599px) {
        padding: 20px 16px;
        margin-top: ${TOOLBAR_HEIGHT_MOBILE};
        min-height: calc(100vh - ${TOOLBAR_HEIGHT_MOBILE});
    }
`;

export const logoWrapper = styled("div")`
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    user-select: none;
`;

export const navigationButton = styled(ListItemButton)`
    &.Mui-selected {
        background-color: rgba(25, 118, 210, 0.08);
        border-right: 3px solid #1976d2;

        & .MuiListItemText-primary {
            color: #1976d2;
            font-weight: 600;
        }
    }
`;
