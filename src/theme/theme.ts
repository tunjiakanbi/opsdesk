// MUI themes generated from the Figma "01 Theme & Tokens" page.
// Light values are the Figma Variables; dark values are their dark-mode counterparts.
import { createTheme, type PaletteMode } from "@mui/material/styles";
import type {} from "@mui/x-data-grid/themeAugmentation";
import type {} from "@mui/x-date-pickers/themeAugmentation";

export type StatusTone = "warning" | "info" | "primary" | "success" | "error";

declare module "@mui/material/styles" {
  interface Palette {
    status: Record<StatusTone, { bg: string; text: string; dot: string }>;
  }
  interface PaletteOptions {
    status?: Record<StatusTone, { bg: string; text: string; dot: string }>;
  }
}

const tokens = {
  light: {
    primary: { main: "#1976D2", dark: "#1565C0", light: "#42A5F5", contrastText: "#FFFFFF" },
    secondary: { main: "#9C27B0", contrastText: "#FFFFFF" },
    background: { default: "#F4F6F8", paper: "#FFFFFF" },
    text: { primary: "rgba(0,0,0,0.87)", secondary: "rgba(0,0,0,0.6)", disabled: "rgba(0,0,0,0.38)" },
    divider: "rgba(0,0,0,0.12)",
    success: { main: "#2E7D32" },
    warning: { main: "#ED6C02" },
    error: { main: "#D32F2F" },
    info: { main: "#0288D1", dark: "#01579B" },
    status: {
      warning: { bg: "#FFF4E5", text: "#663C00", dot: "#ED6C02" },
      info: { bg: "#E5F6FD", text: "#014361", dot: "#0288D1" },
      primary: { bg: "#E3F2FD", text: "#0D47A1", dot: "#1976D2" },
      success: { bg: "#EDF7ED", text: "#1E4620", dot: "#2E7D32" },
      error: { bg: "#FDEDED", text: "#5F2120", dot: "#D32F2F" },
    },
  },
  dark: {
    primary: { main: "#90CAF9", dark: "#42A5F5", light: "#E3F2FD", contrastText: "rgba(0,0,0,0.87)" },
    secondary: { main: "#CE93D8", contrastText: "rgba(0,0,0,0.87)" },
    background: { default: "#0F1214", paper: "#181C1F" },
    text: { primary: "#FFFFFF", secondary: "rgba(255,255,255,0.7)", disabled: "rgba(255,255,255,0.5)" },
    divider: "rgba(255,255,255,0.12)",
    success: { main: "#66BB6A" },
    warning: { main: "#FFA726" },
    error: { main: "#F44336" },
    info: { main: "#29B6F6", dark: "#0288D1" },
    status: {
      warning: { bg: "rgba(255,167,38,0.16)", text: "#FFCC80", dot: "#FFA726" },
      info: { bg: "rgba(41,182,246,0.16)", text: "#81D4FA", dot: "#29B6F6" },
      primary: { bg: "rgba(144,202,249,0.16)", text: "#BBDEFB", dot: "#90CAF9" },
      success: { bg: "rgba(102,187,106,0.16)", text: "#A5D6A7", dot: "#66BB6A" },
      error: { bg: "rgba(244,67,54,0.16)", text: "#EF9A9A", dot: "#F44336" },
    },
  },
} as const;

export const MONO_FONT = "'Roboto Mono', ui-monospace, monospace";

export function getTheme(mode: PaletteMode) {
  const t = tokens[mode];
  const focusRing = { outline: `2px solid ${t.primary.main}`, outlineOffset: 2 };
  return createTheme({
    palette: { mode, ...t },
    spacing: 8,
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: "Roboto, system-ui, sans-serif",
      h1: { fontSize: 24, fontWeight: 700, lineHeight: "32px", letterSpacing: -0.2 },
      h2: { fontSize: 18, fontWeight: 600, lineHeight: "28px" },
      h3: { fontSize: 16, fontWeight: 600, lineHeight: "24px" },
      body1: { fontSize: 14, lineHeight: "20px" },
      body2: { fontSize: 13, lineHeight: "18px" },
      caption: { fontSize: 12, lineHeight: "16px" },
      overline: { fontSize: 11, fontWeight: 600, lineHeight: "16px", letterSpacing: "0.08em", textTransform: "uppercase" },
      button: { fontSize: 14, fontWeight: 500, textTransform: "none", letterSpacing: 0.1 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          // One visible focus ring for keyboard users across the app (WCAG 2.2 focus appearance)
          "*:focus-visible": focusRing,
          ".MuiDataGrid-root .MuiDataGrid-cell:focus-visible, .MuiDataGrid-root .MuiDataGrid-columnHeader:focus-visible": {
            outline: `2px solid ${t.primary.main}`, outlineOffset: -2,
          },
        },
      },
      MuiTextField: { defaultProps: { size: "small" } },
      MuiSelect: { defaultProps: { size: "small" } },
      MuiFormControl: { defaultProps: { size: "small" } },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 8 }, sizeMedium: { minHeight: 40 } },
      },
      MuiIconButton: { styleOverrides: { root: { borderRadius: 8 } } },
      MuiToggleButton: { styleOverrides: { root: { borderRadius: 8, fontWeight: 500 } } },
      MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { outlined: { borderRadius: 12 } } },
      MuiCard: { defaultProps: { variant: "outlined" }, styleOverrides: { root: { borderRadius: 12 } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 12 } } },
      MuiAlert: { styleOverrides: { root: { borderRadius: 8 } } },
      MuiChip: { styleOverrides: { root: { fontWeight: 500 } } },
      MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 500, minHeight: 44 } } },
      MuiTabs: { styleOverrides: { root: { minHeight: 44 } } },
      MuiDataGrid: {
        defaultProps: { rowHeight: 44, columnHeaderHeight: 44 },
        styleOverrides: {
          root: { border: 0, fontSize: 13, "--DataGrid-containerBackground": t.background.paper },
          columnHeaderTitle: {
            fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: t.text.secondary,
          },
          cell: { display: "flex", alignItems: "center" },
        },
      },
      MuiDatePicker: { defaultProps: { slotProps: { textField: { size: "small" } } } },
    },
  });
}

/** Lining, tabular figures so amounts and IDs line up in columns. */
export const tabularSx = { fontVariantNumeric: "tabular-nums" } as const;
/** Monospace for SKUs and other codes where every character matters. */
export const monoSx = { fontFamily: MONO_FONT, fontSize: "0.95em" } as const;
