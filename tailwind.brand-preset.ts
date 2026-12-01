import type { Config } from "tailwindcss";
import type { PluginAPI } from "tailwindcss/types/config";

/**
 * Opt-in "dynamic brand" preset: the red variant Redisplay web uses. Apply it
 * AFTER the default preset so it overrides it:
 *
 *   presets: [uiPreset, brandPreset]
 *
 * The accent is not a fixed hex: it comes from the CSS variable
 * `--brand-primary-rgb` (space-separated RGB channels), so one compiled CSS can
 * render several brands. This preset declares the default (REDCHARGE red,
 * 213 43 30 = #d52b1e) on `:root`; an app overrides it by setting the variable
 * itself (e.g. on <html> or <body>, later in the cascade).
 *
 * Neutrals (surface/text/border/success) are the warm-grey set of that design.
 * Note `surface.page` becomes white: the app must paint a `bg-surface-subtle`
 * canvas behind white cards. Falls back to the default preset for `danger`/`info`.
 */
const brandPrimary = "rgb(var(--brand-primary-rgb))";

const preset: Partial<Config> = {
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "rgb(var(--brand-primary-rgb) / <alpha-value>)",
          // Light wash / border of "active" surfaces (selected card, current step).
          tint: "rgb(var(--brand-primary-rgb) / 0.07)",
          tintBorder: "rgb(var(--brand-primary-rgb) / 0.14)",
          // Accent for SMALL brand-colored text on light surfaces: the raw red is
          // 3.5:1 on white (under AA); 78% over black clears 4.5:1.
          text: `color-mix(in srgb, ${brandPrimary} 78%, black)`,
          // Button hover (the library uses `hover:bg-brand-sidebarHover`).
          sidebarHover: `color-mix(in srgb, ${brandPrimary} 88%, black)`,
          // Sidebar background, deep enough for white nav text.
          sidebar: `color-mix(in srgb, ${brandPrimary} 30%, black)`,
          // Sidebar logo chip: white, on the dark brand sidebar.
          logo: "#ffffff",
          // Active NavItem (`bg-brand-accent`): the accent itself.
          accent: brandPrimary,
        },
        surface: {
          page: "#ffffff",
          card: "#ffffff",
          subtle: "#f7f7f7",
          muted: "#f2f2f2",
        },
        text: {
          primary: "#222222",
          secondary: "#484848",
          tertiary: "#717171",
          muted: "#717171",
        },
        success: {
          DEFAULT: "#008a05",
          dark: "#006b04",
          bg: "#dff3e0",
        },
        border: {
          DEFAULT: "#ebebeb",
          // Controls and cards.
          strong: "#dddddd",
          // Date-range box.
          field: "#b0b0b0",
        },
      },
      boxShadow: {
        card: "0 3px 6px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
      },
    },
  },
  plugins: [
    // Inline plugin (no runtime import of `tailwindcss/plugin`): declares the
    // default accent so the app does not have to, while staying overridable.
    function ({ addBase }: PluginAPI) {
      addBase({ ":root": { "--brand-primary-rgb": "213 43 30" } });
    },
  ],
};

export default preset;
