# AGENTS.md

This file provides guidance to coding agents when working with code in this repository.

## Project

**Color Picker** is a Manifest V3 extension for Chrome and Brave: pick any color on the screen with the native
EyeDropper API and copy it as Hex, RGB, HSL, HSV or OKLCH. Vite + TypeScript + Tailwind CSS 4, no framework, no
runtime dependencies. All visible content is in Spanish.

## Commands

pnpm is the package manager (`pnpm-lock.yaml` is committed; npm/bun also work).

- `pnpm dev` — serves the popup as a normal page at localhost:5173
- `pnpm build` — type-check + unpacked extension in `./dist` (load it from `chrome://extensions`)
- `pnpm lint` — Oxlint
- `pnpm format` / `pnpm format:check` — Prettier
- `pnpm test` — Vitest, node environment by default; DOM tests opt into jsdom with `// @vitest-environment jsdom`

CI: `.github/workflows/ci.yml` runs lint, format check, tests and build on PRs and `main`. Actions are pinned to a SHA.
No Dependabot: dependencies are updated by hand. `pnpm-workspace.yaml` sets `minimumReleaseAge: 1440` (no package
published less than a day ago).

Release: bump `version` in `public/manifest.json` (its only home, `package.json` has none), then push the tag
`v<version>`. `.github/workflows/release.yml` checks that both match and publishes the zip.

## Architecture

`index.html` is the popup and holds all the markup, credits included. `src/main.ts` calls `initPopup()`
(`src/popup.ts`), which wires it by id; `src/color.ts` does the conversions.

- **Hex is the only stored color**: the EyeDropper returns sRGB hex, and `formatColor()` derives every other format from
  it. To add a format: `FORMATS`, `formatters` and an `<option>` in `index.html`.
- **Storage**: `localStorage` keeps `color` and `format`. Values are validated on read (`isHex`, `isFormat`).
- **Popup tests** load the real `index.html` with `?raw`, so ids and markup are covered too. The EyeDropper is mocked: a
  real pick has to be tried by hand, with the browser in the foreground.
- **Body font**: Chrome injects its own unlayered `body` font on extension pages, so ours is set outside `@layer`.
- **No permissions**: the manifest asks for none and `src/manifest.test.ts` enforces it.
- **CSP**: `public/manifest.json` only allows the extension's own files. No inline scripts or styles, no `data:` URLs
  (hence `assetsInlineLimit: 0`) and no network. A new asset type may need its own directive.
- **Icons**: PNG only. Chrome does not accept SVG or WebP as extension icons.
- **Design tokens**: same system as `analytics-dashboard` with `#333b4b` as primary, in `src/style.css`. Light/dark follows
  `prefers-color-scheme`. Use the tokens, not hardcoded colors.

## Conventions

- Conventional Commits, in English, lowercase, no body.
- Features go in a `feat/<slug>` branch with a pull request; everything else goes straight to `main`.
- Code, comments and docs in English.
