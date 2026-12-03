import type { ThemeName } from "./tokens.generated";
import { dark as vidoraDark, light as vidoraLight } from "./mobileTheme";

export type { ThemeName };

/**
 * The user-facing theme *preference* (M2 chunk 2's Settings screen,
 * PLAN.md §17.1's "Theme light/dark/system" row) — `ThemeName` itself
 * stays exactly what `tokens.generated.ts` produces (never hand-edited,
 * per that file's own header), so `"system"` is layered on top in
 * `ThemeProvider.tsx` rather than added to the generated type.
 */
export type ThemeSetting = ThemeName | "system";

export interface NativeTheme {
  name: ThemeName;
  colors: {
    accent: string;
    accentContrast: string;
    /** Owner request (2026-12-03, "Vidora" redesign) — a secondary cyan accent with no web
     * equivalent, used for links/"see all"/highlighted meta text. */
    accentCyan: string;
    /** Owner request (2026-12-03) — a tertiary purple accent, decorative gradients only. */
    accentPurple: string;
    bg: string;
    surface: string;
    surfaceRaised: string;
    surfaceHover: string;
    border: string;
    text: string;
    textSecondary: string;
    /** Owner request (2026-12-03) — a third, dimmer text tier (timestamps, helper copy, icons)
     * below `textSecondary`; additive, nothing existing had a slot for it before. */
    textMuted: string;
    link: string;
  };
  radius: { sm: number; md: number; lg: number; pill: number };
  spacing: { 1: number; 2: number; 3: number; 4: number; 6: number };
  fontSize: { xs: number; sm: number; md: number; lg: number; xl: number };
  fontFamily: string;
}

/**
 * Owner request (2026-12-03): mobile now renders its own hand-authored "Vidora" palette
 * (`./mobileTheme.ts`), deliberately decoupled from `tokens.generated.ts` — that file is
 * CI-enforced to stay in sync with the website's CSS (`npm run gen:tokens`, "DO NOT EDIT BY
 * HAND") and would silently clobber a hand-authored palette on the next regeneration. This is
 * the one seam meant to fork at: `tokens.generated.ts`/`scripts/tokens-to-ts.mjs` are untouched,
 * so that pipeline keeps working for whatever the web still needs it for — only this file's
 * `nativeThemes` export now points elsewhere. `ThemeName` is still the generated type (mobile and
 * web keep the same two theme *names*, "dark"/"light", even though the colors behind them differ).
 */
export const nativeThemes: Record<ThemeName, NativeTheme> = {
  dark: vidoraDark,
  light: vidoraLight,
};

/** Dark is the mobile default (PLAN.md §17.4, §19.3), unlike the web. */
export const DEFAULT_THEME_NAME: ThemeName = "dark";
