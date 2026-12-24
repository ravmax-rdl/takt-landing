/**
 * Colour arithmetic, ported from `crates/takt/src/ui/color.rs` in the takt
 * repository. Colours are 0xRRGGBB numbers.
 */

export type Oklch = { l: number; c: number; h: number };

const channels = (color: number) =>
  [(color >> 16) & 0xff, (color >> 8) & 0xff, color & 0xff] as const;

const toLinear = (v: number) =>
  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;

const fromLinear = (v: number) =>
  v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;

const clamp = (v: number, low: number, high: number) =>
  Math.min(high, Math.max(low, v));

export function toOklch(color: number): Oklch {
  const [r, g, b] = channels(color).map((v) => toLinear(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459949 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const degrees = (Math.atan2(bb, a) * 180) / Math.PI;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(a, bb),
    h: (degrees + 360) % 360,
  };
}

function linearRgb({ l, c, h }: Oklch): number[] {
  const angle = (h * Math.PI) / 180;
  const a = c * Math.cos(angle);
  const b = c * Math.sin(angle);
  const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ];
}

/** The nearest colour a screen can show: chroma is given up, not hue. */
export function fromOklch(color: Oklch): number {
  const c = { l: clamp(color.l, 0, 1), c: Math.max(color.c, 0), h: color.h };
  while (c.c > 0 && !linearRgb(c).every((v) => v >= -0.0005 && v <= 1.0005)) {
    c.c = Math.max(c.c - 0.004, 0);
  }
  return linearRgb(c).reduce(
    (rgb, v) => (rgb << 8) | Math.round(fromLinear(clamp(v, 0, 1)) * 255),
    0,
  );
}

/** `amount` of `b` over `a`, as the screen blends them. */
export function mix(a: number, b: number, amount: number): number {
  const from = channels(a);
  const to = channels(b);
  return from.reduce(
    (rgb: number, v, i) => (rgb << 8) | Math.round(v + (to[i] - v) * amount),
    0,
  );
}

/** WCAG relative luminance. */
export function luminance(color: number): number {
  const [r, g, b] = channels(color).map((v) => toLinear(v / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: number, b: number): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Mixes `color` toward `end` in steps of 5% until it stands out. */
export function untilContrast(
  color: number,
  end: number,
  behind: number,
  wanted: number,
): number {
  for (let step = 0; step <= 20; step++) {
    const mixed = mix(color, end, step * 0.05);
    if (contrast(mixed, behind) >= wanted) return mixed;
  }
  return end;
}

export const hex = (color: number) =>
  `#${(color & 0xffffff).toString(16).padStart(6, "0")}`;

export const hexAlpha = (color: number, alpha: number) =>
  hex(color) +
  Math.round(clamp(alpha, 0, 1) * 255)
    .toString(16)
    .padStart(2, "0");

export const parseHex = (text: string): number | null =>
  /^#[0-9a-f]{6}$/i.test(text) ? parseInt(text.slice(1), 16) : null;
