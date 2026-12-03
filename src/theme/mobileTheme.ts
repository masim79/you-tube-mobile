import type { NativeTheme } from "./index";

/**
 * Hand-authored "Vidora" palette (owner request, 2026-12-03, matching
 * `you-tube/theme/Mobile App Prototype.html`) — mobile's own look from here on, deliberately
 * decoupled from `tokens.generated.ts`'s web-sourced colors. See `theme/index.ts`'s own comment
 * on `nativeThemes` for why this file exists instead of hand-editing the generated one.
 *
 * Only colors and radii change here — spacing, font sizes and `fontFamily` are left exactly as
 * they were (no typography change was asked for), so this is a palette/shape re-skin, not a
 * layout rewrite.
 */
export const dark: NativeTheme = {
  name: "dark",
  colors: {
    accent: "#2B63E0",
    accentContrast: "#FFFFFF",
    accentCyan: "#22D3EE",
    accentPurple: "#8B5CF6",
    bg: "#0A0F1F",
    surface: "#111833",
    surfaceRaised: "#18204A",
    surfaceHover: "#18204A",
    border: "#242E5C",
    text: "#EAF0FF",
    textSecondary: "#C4CDEF",
    textMuted: "#8D9AC8",
    link: "#22D3EE",
  },
  radius: { sm: 8, md: 16, lg: 24, pill: 999 },
  spacing: { 1: 4, 2: 8, 3: 12, 4: 16, 6: 24 },
  fontSize: { xs: 12, sm: 14, md: 16, lg: 20, xl: 24 },
  fontFamily: "Roboto",
};

export const light: NativeTheme = {
  name: "light",
  colors: {
    accent: "#1D4ED8",
    accentContrast: "#FFFFFF",
    accentCyan: "#0891B2",
    accentPurple: "#7C3AED",
    bg: "#F3F6FD",
    surface: "#FFFFFF",
    surfaceRaised: "#E9EFFC",
    surfaceHover: "#E9EFFC",
    border: "#DCE3F4",
    text: "#0E1630",
    textSecondary: "#3A4670",
    textMuted: "#5F6B96",
    link: "#0891B2",
  },
  radius: { sm: 8, md: 16, lg: 24, pill: 999 },
  spacing: { 1: 4, 2: 8, 3: 12, 4: 16, 6: 24 },
  fontSize: { xs: 12, sm: 14, md: 16, lg: 20, xl: 24 },
  fontFamily: "Roboto",
};
