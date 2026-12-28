# Color Picker

Minimal Chrome and Brave extension to pick any color on the screen, inside or outside the browser, and copy it in the format you need.

- **Manifest V3** — a single popup, no permissions, no access to the pages you visit.
- **EyeDropper API** — native screen color picking.
- **Vite** + **TypeScript** — build, no framework.
- **Tailwind CSS 4** — design tokens, light/dark mode following the system.
- **Fontsource** — self-hosted fonts.
- **Vitest** — unit tests; **Oxlint** + **Prettier** — linting and formatting.
- **pnpm** — package manager.

![cover](./public/cover.webp)

## Usage

1. Open the popup and click **Elegir color**.
2. Click any pixel, inside or outside the browser. `Esc` cancels.
3. Choose a format and copy the value. The last color and format are remembered.

| Format | Example                 |
| :----- | :---------------------- |
| Hex    | `#663399`               |
| RGB    | `rgb(102, 51, 153)`     |
| HSL    | `hsl(270, 50%, 40%)`    |
| HSV    | `hsv(270, 67%, 60%)`    |
| OKLCH  | `oklch(44% 0.16 303.4)` |

> Tested on Windows 11 with Chromium 159 and Brave 159. Windows that are always on top may cover the eyedropper and get the click instead.

## Installation

1. Download `color-picker-vX.Y.Z.zip` from the [latest release](https://github.com/hectorolisan/color-picker/releases/latest) and unzip it.
2. Open `chrome://extensions` (or `brave://extensions`) and enable **Developer mode**.
3. Click **Load unpacked** and select the unzipped folder.

## Project Structure

```
/
├── .github/workflows/
│   ├── ci.yml              # Lint, format, test and build
│   └── release.yml         # Zip + GitHub release on v* tags
├── public/
│   ├── cover.webp
│   ├── icons/              # Extension icons (PNG only)
│   └── manifest.json       # Extension manifest, holds the version
├── src/
│   ├── color.ts            # Hex → RGB, HSL, HSV and OKLCH
│   ├── color.test.ts
│   ├── eye-dropper.d.ts    # EyeDropper types, missing in lib.dom
│   ├── main.ts             # Entry: fonts, styles and popup
│   ├── manifest.test.ts
│   ├── popup.ts            # Pick, format, copy and remember
│   ├── popup.test.ts
│   └── style.css           # Tailwind + design tokens
├── index.html              # Popup markup and credits
├── AGENTS.md
├── LICENSE
├── package.json
└── vite.config.ts
```

## Available Scripts

| Command             | Action                                                    |
| :------------------ | :-------------------------------------------------------- |
| `pnpm install`      | Install all dependencies                                  |
| `pnpm dev`          | Serve the popup as a page at `localhost:5173`             |
| `pnpm build`        | Type-check and build the unpacked extension into `./dist` |
| `pnpm lint`         | Run Oxlint                                                |
| `pnpm format`       | Format with Prettier                                      |
| `pnpm format:check` | Check formatting                                          |
| `pnpm test`         | Run Vitest                                                |

> You can also use `npm` or `bun` if you prefer.

## Releasing

Bump `version` in `public/manifest.json`, commit, then push the matching tag (`v1.2.3`). The release workflow fails if they differ.

---

Developed by Héctor Olivares Sánchez.
Inspired by [ColorZilla](https://chromewebstore.google.com/detail/colorzilla/bhlhnicpbhignbdhedgjhgdocnmhomnp).
