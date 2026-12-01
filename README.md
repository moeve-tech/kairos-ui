# @moeve-ui/ui

Moeve/Redinamic component library, published as `@moeve-ui/ui` under the `moeve-ui` npm organization. This is an **independent** project, not tied to any particular app - today it's used by `kairos-frontend` (Impact Simulator), but it's meant to be reused across future projects, the same way an equivalent Vite + MUI library was built before.

It's built with [`tsup`](https://tsup.egoist.dev/) into a compiled `dist/` (ESM + CJS + `.d.ts`), so consumers just `npm install @moeve-ui/ui` like any other package - no `transpilePackages` or knowledge of our TS setup required on their end.

## ⚠️ About this delivery's tests (read before running `npm test`)

Same as with the rest of the project, this was written without access to the npm registry (blocked in the environment I work in), so **I was never able to install vitest or @testing-library, and I never actually ran a single one of these 15 tests.** I'm not going to tell you "it's tested" without having seen it pass.

What I did do:

- Wrote each test by reading the actual code of the component it tests (no invented behavior) - assertions based on the classes/text the component actually renders.
- Built a minimal type shim for `vitest` and `@testing-library/react` (in the same manual type-checker I use for the whole project) and ran `tsc --noEmit` over the 15 tests - 0 syntax/type errors.
- That review already found and fixed 3 real issues before delivering this to you:
  1. **A real bug in `MiniMapCard`**: it rendered `{overlayLinkLabel} ({competitorCount})`, and whoever uses it in `kairos-frontend` (`DecisionFactorsCard.tsx`) already includes the count inside `overlayLinkLabel` - the result on screen was `"Basado en 3 competidores clave (3)"`, duplicated. The component was fixed (see `src/molecules/MiniMapCard/MiniMapCard.tsx`).
  2. One of my `CompetitorRow` tests had the `trend` color inverted (I assumed "competitor's price going up = bad = red", but the component intentionally paints it the other way around: if the competitor raises their price it's a good competitive signal for us = green). I fixed it to reflect the real behavior, not what I expected.
  3. A `PriceRangeSlider` test with `value` equal to `currentPrice` would have failed with "multiple elements found" (the component renders that number twice on screen - the tooltip and the current price). Just like a real UI bug, only in the test.

What I **couldn't** verify: that the tests actually pass (`vitest run`), or that the type shim captures 100% of those libraries' real API. Run `npm install && npm test` on your Mac (regular Terminal) and let me know what breaks - at this level of review I expect it to be little, but I won't claim it without having run it.

## What's included

- **Design tokens** (`src/tokens/colors.ts`) - the single source of truth for brand colors, extracted from the "Redinamic-tec" Figma file. `tailwind.preset.ts` exposes them as a Tailwind preset.
- **Custom icon set** (`src/icons/`) - plain SVG, no external dependencies.
- **15 components organized by Atomic Design** (Brad Frost) - see the section below.

## Structure: Atomic Design (atoms / molecules / organisms)

```
src/
├── atoms/       Avatar, Badge, Button, Card, ProgressBar
├── molecules/   SegmentedTabs, NavItem, StatTile, DecisionFactorRow,
│                CompetitorRow, PriceRangeSlider, MiniMapCard, Select
└── organisms/   Sidebar, TopBar, ConfirmDialog
```

- **atoms/** - don't compose any other component in the library. The smallest building blocks: a button, a badge, an avatar circle.
- **molecules/** - compose 1 or more atoms (`StatTile` uses `Badge` + `ProgressBar`; `CompetitorRow` uses `Avatar`), or are a self-contained control with its own interaction logic (`PriceRangeSlider`, `SegmentedTabs`).
- **organisms/** - assemble a full screen section by combining molecules/atoms (`Sidebar` = `NavItem` × N + `Avatar`; `ConfirmDialog` = a complete modal with `Button`).

`tokens/` and `icons/` are deliberately left out of this hierarchy - they aren't "components" in the Atomic Design sense (they have no visual composition of their own; they're the raw materials the atoms/molecules/organisms consume).

**This doesn't contradict Fractal Component Design (FCD)**: each component still lives in its own self-contained file, with the same shape (props interface + responsibility comment + the component), regardless of which folder it's in - the only thing that changed is that folder now also documents its composition tier. See `../kairos-frontend/ARCHITECTURE.md` for the rest of the principles (SOLID, Clean Code) with examples.

## `Select`

A native `<select>` with the library's field look (rounded-xl, border, 1px brand-colour focus border, chevron), so every select in every app looks the same. It stays native: keyboard, screen readers and the OS picker on mobile come for free. One size (`p-3 text-sm`), full width of its container by default; `className` goes on the wrapper, so limit the width there.

```tsx
import { Select } from "@moeve-ui/ui";

<Select
  label="Cliente"
  className="w-56"
  value={clientId}
  onValueChange={setClientId}
  options={[{ value: "", label: "Todos los clientes" }, ...(clients ?? []).map((c) => ({ value: c.id, label: c.name }))]}
/>
```

- Options come from `options` (`readonly { value, label, disabled? }[]`, so `as const` arrays work) or from `<option>` children (both can be combined; `options` render first).
- `label` is optional and linked with `htmlFor`; without it pass `aria-label`.
- `error` (message) turns the border red, sets `aria-invalid`, is linked via `aria-describedby` and the message has `role="alert"` so screen readers announce it; `hint` is helper text shown when there is no error.
- Every native select attribute is forwarded (`value`, `defaultValue`, `onChange`, `name`, `required`, `disabled`, `id`...), except `size`. `onValueChange(value)` is a shortcut over `onChange`.

## `TextField`

A native `<input>` twin of `Select`: same `rounded-xl` border, 1px brand-colour focus border, label and message layout. Full width by default; `className` goes on the wrapper.

```tsx
import { TextField } from "@moeve-ui/ui";

<TextField label="Correo" type="email" value={email} onValueChange={setEmail} error={emailError} />
<TextField label="Placa" type="search" hint="Presiona Enter para buscar." leading={<SearchIcon />} />
<TextField
  label="Contraseña"
  type={visible ? "text" : "password"}
  trailing={<button type="button" onClick={toggle}>Mostrar</button>}
/>
```

- Every native input attribute is forwarded to the `<input>` (`type`, `value`, `defaultValue`, `onChange`, `placeholder`, `min`/`max`, `inputMode`, `autoComplete`, `aria-*`...), except `size`. `onValueChange(value)` is a shortcut over `onChange`.
- `label` is linked with `htmlFor`; without it pass `aria-label`. `error` sets `aria-invalid`, is linked via `aria-describedby` and has `role="alert"`; `hint` is shown only when there is no error.
- Height is fixed at 46px (the same as `Select`) also for `type="date"` and `type="search"`, so they align in a filter bar. Use `items-start` on the row so a hint appearing under one field does not move the others.
- `leading` (decorative, not clickable) and `trailing` (can be a button) render inside the control and add the matching padding.

## Client-side navigation (`linkComponent`)

`Sidebar` (and `NavItem`) render plain `<a href>` by default, which makes a full page load on every click. The library does not depend on any router; to navigate client-side, pass your router's link component through the optional `linkComponent` prop (types `NavLinkComponent` / `NavLinkProps` are exported):

```tsx
import Link from "next/link";
import { Sidebar } from "@moeve-ui/ui";

<Sidebar navItems={navItems} user={user} linkComponent={Link} />
```

It receives `href`, `className`, `onClick` and `children`. Omit it and the output is unchanged.

## Tests

Each component has its test right next to it (`Badge.tsx` + `Badge.test.tsx` in the same folder) using [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/react). What actually matters about each one was tested: what it renders, which classes it applies based on its props/variants, and that callbacks (`onClick`, `onChange`, etc.) fire with the correct arguments - no giant snapshots, no testing internal implementation.

```bash
npm test        # runs all tests once
npm run test:watch
```

## How a consuming project installs it

Published to the public npm registry under the `moeve-ui` org:

```bash
npm install @moeve-ui/ui
```

```jsonc
// package.json of the project that consumes it
{
  "dependencies": {
    "@moeve-ui/ui": "^0.1.0"
  }
}
```

Its Tailwind preset is a separate entry point:

```js
// tailwind.config.js of the consuming project
module.exports = {
  presets: [require("@moeve-ui/ui/tailwind.preset")],
  // ...
};
```

### Dynamic brand preset (red variant)

An opt-in second preset with the red brand Redisplay web uses. The accent comes from the CSS variable `--brand-primary-rgb` (default `213 43 30`, declared on `:root` by the preset itself), so an app can override it at runtime for another brand.

```js
// tailwind.config.js
const uiPreset = require("@moeve-ui/ui/tailwind.preset");
const brandPreset = require("@moeve-ui/ui/tailwind.brand-preset");

module.exports = {
  presets: [uiPreset, brandPreset], // brandPreset last: it overrides
  content: ["./src/**/*.{ts,tsx}", "./node_modules/@moeve-ui/ui/dist/**/*.{js,mjs}"],
};
```

- It is additive: the default preset is unchanged. It overrides `brand`, `surface`, `text`, `success`, `border` and `boxShadow.card`.
- `surface.page` becomes white, so the app must put a `bg-surface-subtle` canvas behind white cards (Redisplay does it in its AppShell).
- In the `Sidebar` the logo is white (`text-brand-logo` = `#ffffff`) on the dark brand sidebar.
- Use `text-brand-text` (not `text-brand-primary`) for small brand-colored text: it is darkened to clear 4.5:1 on white.

### `brand.text` token

`brand.text` is the colour for SMALL brand-coloured text (text buttons, links, labels). The default preset defines it equal to `brand.primary` (`#006395`), so nothing changes visually; the red preset darkens it (78% red over black) to clear AA (4.5:1) on white. Kairos components use `text-brand-text` for small brand text; `text-brand-primary` stays on icons, backgrounds, borders, focus rings, the `Logo` accent and large text.

Since 0.7.1: consumers that override `.text-brand-primary` in their own CSS (e.g. the "fluxer" brand in redisplay-admin's `globals.css`) must add the same override for `.text-brand-text` when upgrading, or small brand text will keep the default colour.

### Typography (Moeve Sans)

The preset's `font-sans` matches moeve.es: `"Moeve Sans", moevelight, "Century Gothic", Helvetica, Arial, sans-serif` (see `src/tokens/typography.ts`).

Moeve Sans is Moeve's proprietary corporate typeface, so **this package does not ship the font files**. Each app registers it with its own `@font-face`, using the font files provided by the brand team, under a single family name with one rule per weight:

```css
@font-face {
  font-family: "Moeve Sans";
  font-weight: 300;
  font-style: normal;
  font-display: swap;
  src: url("/fonts/MoeveSans/MoeveSans-Light.woff2") format("woff2");
}
/* repeat for 400 (Regular), 500 (Medium), 700 (Bold) with their files */
```

Without those files, browsers fall back to Century Gothic (installed on Windows/macOS), the same fallback the official site uses.

### Local development against an unpublished change

While iterating on a change here before publishing a new version, a consumer can still point at this folder instead of the registry:

```jsonc
{
  "dependencies": {
    "@moeve-ui/ui": "file:../kairos-ui"
  }
}
```

Run `npm run build` here first (the consumer picks up `dist/`, not `src/`), then `npm install` again on their side after each change.

## Development

```bash
npm install       # installs devDependencies: React, TS, Tailwind, Vitest, Testing Library, tsup, Storybook
npm run typecheck # tsc --noEmit
npm test          # vitest run
npm run build     # tsup -> dist/ (index + tailwind.preset, ESM + CJS + .d.ts)
npm run storybook # visual playground on http://localhost:6006
```

## Publishing a new version

```bash
npm login                        # once per machine, needs to be a member of the moeve-ui org
npm version patch                # or minor/major - bumps package.json + creates a git tag
npm publish                      # runs prepublishOnly (typecheck + test + build) automatically
```

`publishConfig.access` is set to `"public"` in `package.json`, so the scoped package publishes as public (free on npm - a *private* scoped package needs a paid npm org plan). If that's not what you want, override it once with `npm publish --access restricted`.
