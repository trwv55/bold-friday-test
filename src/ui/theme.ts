import { createTheme } from '@mui/material/styles';
import tokensJson from '../../design/design-tokens.json';

const t = tokensJson as any;
export const TOKENS = t;
export const COLORS = t.colors;

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: COLORS.brand.primary,
      dark: COLORS.brand.hover,
      light: COLORS.brand.soft,
      contrastText: COLORS.text.onAccent,
    },
    background: { default: COLORS.bg.page, paper: COLORS.bg.surface },
    text: { primary: COLORS.text.primary, secondary: COLORS.text.secondary },
    divider: COLORS.divider,
    success: { main: COLORS.status.success },
    warning: { main: COLORS.status.warning },
    error: { main: COLORS.status.danger },
  },
  shape: { borderRadius: t.radius.md },
  spacing: 4,
  typography: {
    fontFamily: `"${t.typography.fontFamily}", ${t.typography.fallback}`,
    h1: {
      fontSize: t.typography.display.size,
      fontWeight: t.typography.display.weight,
      lineHeight: t.typography.display.lineHeight,
      letterSpacing: t.typography.display.letterSpacing,
    },
    h2: {
      fontSize: t.typography.heading.size,
      fontWeight: t.typography.heading.weight,
      lineHeight: t.typography.heading.lineHeight,
      letterSpacing: t.typography.heading.letterSpacing,
    },
    body1: {
      fontSize: t.typography.body.size,
      fontWeight: t.typography.body.weight,
      lineHeight: t.typography.body.lineHeight,
    },
    body2: {
      fontSize: t.typography.caption.size,
      fontWeight: t.typography.caption.weight,
      lineHeight: t.typography.caption.lineHeight,
    },
    subtitle1: {
      fontSize: t.typography.label.size,
      fontWeight: t.typography.label.weight,
      lineHeight: t.typography.label.lineHeight,
    },
    button: {
      fontSize: t.typography.label.size,
      fontWeight: t.typography.label.weight,
      lineHeight: t.typography.label.lineHeight,
      textTransform: 'none',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 12 },
        contained: { boxShadow: '0 2px 6px 0 rgba(236,105,53,0.28)' },
        outlined: { borderColor: COLORS.border },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: `1px solid ${COLORS.border}`,
          boxShadow: '0 2px 8px 0 rgba(0,0,0,0.06)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none' } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
    MuiLinearProgress: {
      styleOverrides: { root: { borderRadius: 999, backgroundColor: '#F0F0F0' } },
    },
  },
});
