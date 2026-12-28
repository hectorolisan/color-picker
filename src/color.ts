export const FORMATS = ["hex", "rgb", "hsl", "hsv", "oklch"] as const;
export type Format = (typeof FORMATS)[number];

export const isFormat = (value: unknown): value is Format => FORMATS.some((format) => format === value);
export const isHex = (value: unknown): value is string => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);

type Triple = [number, number, number];

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Triple;
const round = (value: number, digits = 0) => Number(value.toFixed(digits));
// 359.9 rounds to 360, which is the same hue as 0
const degrees = (value: number, digits = 0) => round((value + 360) % 360, digits) % 360;
const percent = (value: number, digits = 0) => `${round(value * 100, digits)}%`;

function hueMaxMin(hex: string): Triple {
  const [r, g, b] = channels(hex).map((c) => c / 255) as Triple;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta === 0) return [0, max, min];
  const sector = max === r ? (g - b) / delta : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return [sector * 60, max, min];
}

function toHsl(hex: string) {
  const [hue, max, min] = hueMaxMin(hex);
  const lightness = (max + min) / 2;
  const saturation = max === min ? 0 : (max - min) / (1 - Math.abs(2 * lightness - 1));
  return `hsl(${degrees(hue)}, ${percent(saturation)}, ${percent(lightness)})`;
}

function toHsv(hex: string) {
  const [hue, max, min] = hueMaxMin(hex);
  return `hsv(${degrees(hue)}, ${percent(max === 0 ? 0 : (max - min) / max)}, ${percent(max)})`;
}

// matrices from https://bottosson.github.io/posts/oklab/
function toOklch(hex: string) {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as Triple;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = round(Math.hypot(a, bb), 3);
  // hue of a gray is only rounding noise
  const hue = chroma === 0 ? 0 : degrees((Math.atan2(bb, a) * 180) / Math.PI, 1);
  return `oklch(${percent(lightness, 1)} ${chroma} ${hue})`;
}

const formatters: Record<Format, (hex: string) => string> = {
  hex: (hex) => hex.toLowerCase(),
  rgb: (hex) => `rgb(${channels(hex).join(", ")})`,
  hsl: toHsl,
  hsv: toHsv,
  oklch: toOklch,
};

export const formatColor = (hex: string, format: Format) => formatters[format](hex);
