// not in lib.dom yet: https://developer.mozilla.org/en-US/docs/Web/API/EyeDropper
interface EyeDropper {
  open(options?: { signal?: AbortSignal }): Promise<{ sRGBHex: string }>;
}

declare var EyeDropper: { new (): EyeDropper } | undefined;
