/**
 * takt's theme generator, ported from `crates/takt/src/ui/theme.rs`. A theme is
 * a base colour, an accent colour and a contrast; every other colour follows.
 */
import type { CSSProperties } from "react";
import {
  contrast,
  fromOklch,
  hex,
  hexAlpha,
  mix,
  toOklch,
  untilContrast,
  type Oklch,
} from "./color";

export type ThemeSpec = {
  name: string;
  base: number;
  accent: number;
  /** 0 to 100. */
  contrast: number;
};

const theme = (name: string, base: number, accent: number): ThemeSpec => ({
  name,
  base,
  accent,
  contrast: 50,
});

/** The eleven themes takt 0.1.0 comes with. */
export const THEMES: ThemeSpec[] = [
  theme("takt Dark", 0x1b1b1d, 0x5e6ad2),
  theme("Black", 0x0d0d0f, 0x5e6ad2),
  theme("Midnight", 0x0b1020, 0x6c8cff),
  theme("Graphite", 0x1a1a1c, 0xa1a1aa),
  theme("Nord", 0x2a303c, 0x88c0d0),
  theme("Rosé", 0x191724, 0xebbcba),
  theme("Forest", 0x0e1512, 0x4cb782),
  theme("takt Light", 0xf5f5f4, 0x5e6ad2),
  theme("Paper", 0xf7f7f7, 0x26262b),
  theme("Sand", 0xf1ebe0, 0xb4541f),
  theme("Solarized Light", 0xeee8d5, 0x1f6fa8),
];

export const isDark = (spec: ThemeSpec) => toOklch(spec.base).l < 0.6;

/** A dark base at least this light has a surface darker than itself. */
const INSET_FROM = 0.2;

export type Palette = ReturnType<typeof palette>;

export function palette(spec: ThemeSpec) {
  const dark = isDark(spec);
  const amount = Math.min(100, Math.max(0, spec.contrast));
  // 1 at the default contrast.
  const k = 0.5 + amount / 100;
  const base = toOklch(spec.base);
  // Between these no text colour could stand out.
  base.l = dark ? Math.min(base.l, 0.34) : Math.max(base.l, 0.86);
  const app = fromOklch(base);
  const raise = (step: number) =>
    fromOklch({
      l: Math.min(base.l + step * k, 1),
      // Light surfaces fade to white, dark ones keep their hue.
      c: dark ? base.c : base.c * 0.45,
      h: base.h,
    });
  const [surface, raised, control] =
    dark && base.l > INSET_FROM
      ? [raise(-0.042), raise(0.018), raise(0.03)]
      : dark
        ? [raise(0.028), raise(0.062), raise(0.08)]
        : [raise(0.035), raise(0.045), raise(0.045)];
  const weekend = mix(surface, app, 0.45);

  // Text has to read on all of these.
  const grounds = [app, surface, weekend, raised];
  const reads = (color: number, ratio: number) =>
    grounds.every((ground) => contrast(color, ground) >= ratio);
  const end = dark ? 0xffffff : 0x000000;
  const readable = (tone: Oklch, ratio: number) => {
    const to = dark ? 1 : 0;
    for (let step = 0; step <= 200; step++) {
      const l = tone.l + ((to - tone.l) * step) / 200;
      const color = fromOklch({ ...tone, l });
      if (reads(color, ratio)) return color;
    }
    return end;
  };
  const neutral = { ...base, c: Math.min(base.c, 0.012) };
  const text = readable(neutral, 11.5 + 0.06 * amount);
  const secondary = readable(neutral, 6.5 + 0.03 * amount);
  const tertiary = readable(neutral, 4.5 + 0.01 * amount);
  const line = (onDark: number, onLight: number) =>
    hexAlpha(text, k * (dark ? onDark : onLight));

  const onAccent = contrast(spec.accent, 0xffffff) >= 4.5 ? 0xffffff : 0x000000;
  let accentText = end;
  for (let step = 0; step <= 20; step++) {
    const color = mix(spec.accent, end, step * 0.05);
    if (reads(color, 4.5)) {
      accentText = color;
      break;
    }
  }
  const danger = untilContrast(
    fromOklch({ l: 0.63, c: 0.2, h: 24 }),
    0x000000,
    0xffffff,
    4.5,
  );

  return {
    dark,
    app,
    surface,
    weekend,
    raised,
    control,
    text,
    secondary,
    tertiary,
    accent: spec.accent,
    onAccent,
    accentText,
    danger,
    hover: hexAlpha(text, dark ? 0.055 : 0.045),
    selected: hexAlpha(text, dark ? 0.095 : 0.08),
    lineSubtle: line(0.055, 0.065),
    line: line(0.09, 0.105),
    lineStrong: line(0.22, 0.24),
    accentSubtle: hexAlpha(spec.accent, dark ? 0.22 : 0.12),
  };
}

/** How an event in a calendar's colour is drawn on the calendar panel. */
export function eventTint(color: number, p: Palette, past = false) {
  const { surface, dark } = p;
  const end = dark ? 0xffffff : 0x000000;
  const fill = mix(surface, color, dark ? 0.26 : 0.14);
  const bar = untilContrast(color, end, surface, dark ? 3 : 1.6);
  const text = untilContrast(color, end, fill, 5.5);
  if (!past) return { fill, bar, text };
  const faded = mix(surface, color, dark ? 0.12 : 0.07);
  return {
    fill: faded,
    bar: mix(surface, bar, 0.5),
    text: untilContrast(mix(surface, text, 0.55), end, faded, 4.5),
  };
}

export const CALENDARS = {
  personal: { name: "Personal", color: 0x7986cb },
  family: { name: "Family", color: 0x33b679 },
  work: { name: "Work", color: 0xe67c73 },
  birthdays: { name: "Birthdays", color: 0xf6bf26 },
} as const;

export type CalendarId = keyof typeof CALENDARS;

/** The palette as `--t-*` custom properties, for anything drawn as takt. */
export function themeVars(spec: ThemeSpec): CSSProperties {
  const p = palette(spec);
  const vars: Record<string, string> = {
    "--t-app": hex(p.app),
    "--t-surface": hex(p.surface),
    "--t-weekend": hex(p.weekend),
    "--t-raised": hex(p.raised),
    "--t-control": hex(p.control),
    "--t-text": hex(p.text),
    "--t-secondary": hex(p.secondary),
    "--t-tertiary": hex(p.tertiary),
    "--t-accent": hex(p.accent),
    "--t-on-accent": hex(p.onAccent),
    "--t-accent-text": hex(p.accentText),
    "--t-accent-subtle": p.accentSubtle,
    "--t-danger": hex(p.danger),
    "--t-hover": p.hover,
    "--t-selected": p.selected,
    "--t-line-subtle": p.lineSubtle,
    "--t-line": p.line,
    "--t-line-strong": p.lineStrong,
  };
  for (const [id, { color }] of Object.entries(CALENDARS)) {
    for (const past of [false, true]) {
      const tint = eventTint(color, p, past);
      const name = `--t-${id}${past ? "-past" : ""}`;
      vars[`${name}-fill`] = hex(tint.fill);
      vars[`${name}-bar`] = hex(tint.bar);
      vars[`${name}-text`] = hex(tint.text);
    }
  }
  return vars as CSSProperties;
}

export const TAKT_DARK = THEMES[0];
