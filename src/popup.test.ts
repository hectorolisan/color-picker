// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from "vitest";
import html from "../index.html?raw";
import { initPopup } from "./popup";

const open = vi.fn<() => Promise<{ sRGBHex: string }>>();
const writeText = vi.fn<(text: string) => Promise<void>>();
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

function start() {
  document.documentElement.innerHTML = html;
  initPopup();
}

function choose(format: string) {
  $<HTMLSelectElement>("format").value = format;
  $("format").dispatchEvent(new Event("change"));
}

beforeEach(() => {
  localStorage.clear();
  open.mockReset().mockResolvedValue({ sRGBHex: "#663399" });
  writeText.mockReset().mockResolvedValue();
  vi.stubGlobal(
    "EyeDropper",
    class {
      open = open;
    },
  );
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  start();
});

it("shows no result until a color is picked", async () => {
  expect($("result").hidden).toBe(true);
  $("pick").click();
  await vi.waitFor(() => expect($("result").hidden).toBe(false));
  expect($("value").textContent).toBe("#663399");
  expect($("swatch").style.backgroundColor).toBe("rgb(102, 51, 153)");
});

it("copies the color in the chosen format", async () => {
  $("pick").click();
  await vi.waitFor(() => expect($("result").hidden).toBe(false));
  choose("hsl");
  $("copy").click();
  await vi.waitFor(() => expect($("status").textContent).toBe("Copiado"));
  expect(writeText).toHaveBeenCalledWith("hsl(270, 50%, 40%)");
});

it("remembers the last color and format", async () => {
  $("pick").click();
  await vi.waitFor(() => expect($("result").hidden).toBe(false));
  choose("rgb");
  start();
  expect($<HTMLSelectElement>("format").value).toBe("rgb");
  expect($("value").textContent).toBe("rgb(102, 51, 153)");
});

it("ignores tampered storage", () => {
  localStorage.setItem("color", "url(https://example.com)");
  localStorage.setItem("format", "nope");
  start();
  expect($("result").hidden).toBe(true);
  expect($<HTMLSelectElement>("format").value).toBe("hex");
});

it("stays quiet when the user cancels and reports other failures", async () => {
  open.mockRejectedValueOnce(new DOMException("", "AbortError"));
  $("pick").click();
  await vi.waitFor(() => expect($<HTMLButtonElement>("pick").disabled).toBe(false));
  expect($("status").textContent).toBe("");

  open.mockRejectedValueOnce(new DOMException("", "OperationError"));
  $("pick").click();
  await vi.waitFor(() => expect($("status").textContent).toContain("No se pudo capturar"));
});

it("explains when the browser has no EyeDropper or the copy fails", async () => {
  vi.stubGlobal("EyeDropper", undefined);
  $("pick").click();
  expect($("status").textContent).toContain("no permite capturar");

  writeText.mockRejectedValueOnce(new Error("denied"));
  $("copy").click();
  await vi.waitFor(() => expect($("status").textContent).toContain("No se pudo copiar"));
});
