import { describe, expect, it } from "vitest";
import { FORMATS, formatColor, isFormat, isHex } from "./color";

const all = (hex: string) => FORMATS.map((format) => formatColor(hex, format));

describe("formatColor", () => {
  it.each([
    ["#FF0000", ["#ff0000", "rgb(255, 0, 0)", "hsl(0, 100%, 50%)", "hsv(0, 100%, 100%)", "oklch(62.8% 0.258 29.2)"]],
    [
      "#00ff00",
      ["#00ff00", "rgb(0, 255, 0)", "hsl(120, 100%, 50%)", "hsv(120, 100%, 100%)", "oklch(86.6% 0.295 142.5)"],
    ],
    [
      "#0000ff",
      ["#0000ff", "rgb(0, 0, 255)", "hsl(240, 100%, 50%)", "hsv(240, 100%, 100%)", "oklch(45.2% 0.313 264.1)"],
    ],
    ["#663399", ["#663399", "rgb(102, 51, 153)", "hsl(270, 50%, 40%)", "hsv(270, 67%, 60%)", "oklch(44% 0.16 303.4)"]],
  ])("converts %s", (hex, expected) => {
    expect(all(hex)).toEqual(expected);
  });

  it("gives grays no hue, saturation or chroma", () => {
    expect(all("#ffffff").slice(2)).toEqual(["hsl(0, 0%, 100%)", "hsv(0, 0%, 100%)", "oklch(100% 0 0)"]);
    expect(all("#808080").slice(2)).toEqual(["hsl(0, 0%, 50%)", "hsv(0, 0%, 50%)", "oklch(60% 0 0)"]);
    expect(all("#000000").slice(2)).toEqual(["hsl(0, 0%, 0%)", "hsv(0, 0%, 0%)", "oklch(0% 0 0)"]);
  });

  it("wraps a hue that rounds to 360", () => {
    expect(formatColor("#ff0001", "hsl")).toBe("hsl(0, 100%, 50%)");
    expect(formatColor("#ff0001", "hsv")).toBe("hsv(0, 100%, 100%)");
  });
});

it("validates stored values", () => {
  expect(["#a1B2c3", "#fff", "red", "#gggggg", "#a1b2c3;", null].map(isHex)).toEqual([
    true,
    false,
    false,
    false,
    false,
    false,
  ]);
  expect(["oklch", "lab", null].map(isFormat)).toEqual([true, false, false]);
});
