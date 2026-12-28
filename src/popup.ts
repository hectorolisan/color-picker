import { type Format, formatColor, isFormat, isHex } from "./color";

// storage may be blocked by the browser: only the remembered color and format are lost
function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

function element<T extends HTMLElement>(id: string, type: new () => T): T {
  const found = document.getElementById(id);
  if (!(found instanceof type)) throw new Error(`Missing #${id}`);
  return found;
}

export function initPopup() {
  const pick = element("pick", HTMLButtonElement);
  const result = element("result", HTMLElement);
  const swatch = element("swatch", HTMLElement);
  const select = element("format", HTMLSelectElement);
  const value = element("value", HTMLElement);
  const copy = element("copy", HTMLButtonElement);
  const status = element("status", HTMLElement);

  const storedColor = read("color");
  const storedFormat = read("format");
  let color = isHex(storedColor) ? storedColor : null;
  let format: Format = isFormat(storedFormat) ? storedFormat : "hex";

  function render() {
    select.value = format;
    result.hidden = color === null;
    if (color === null) return;
    swatch.style.backgroundColor = color;
    value.textContent = formatColor(color, format);
  }

  pick.addEventListener("click", async () => {
    status.textContent = "";
    if (typeof EyeDropper === "undefined") {
      status.textContent = "Este navegador no permite capturar colores.";
      return;
    }
    pick.disabled = true;
    try {
      color = (await new EyeDropper().open()).sRGBHex;
      write("color", color);
      render();
    } catch (error) {
      // AbortError: the user pressed Esc
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        status.textContent = "No se pudo capturar el color. Inténtalo de nuevo.";
      }
    } finally {
      pick.disabled = false;
    }
  });

  select.addEventListener("change", () => {
    if (!isFormat(select.value)) return;
    format = select.value;
    write("format", format);
    status.textContent = "";
    render();
  });

  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(value.textContent ?? "");
      status.textContent = "Copiado";
    } catch {
      status.textContent = "No se pudo copiar. Selecciona el texto y cópialo a mano.";
    }
  });

  render();
}
