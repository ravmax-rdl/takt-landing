import { describe, expect, test } from "bun:test";
import { contrast, fromOklch, hex, toOklch } from "./color";
import { CALENDARS, eventTint, isDark, palette, THEMES } from "./theme";

describe("theme generator", () => {
  test("OKLCH round trips", () => {
    for (const color of [0x000000, 0xffffff, 0x5e6ad2, 0x0c0d0e, 0xff0000, 0xb07cff]) {
      const back = fromOklch(toOklch(color));
      for (const shift of [16, 8, 0]) {
        const [a, b] = [(color >> shift) & 0xff, (back >> shift) & 0xff];
        expect(Math.abs(a - b), `${hex(color)} → ${hex(back)}`).toBeLessThanOrEqual(1);
      }
    }
  });

  test("seven dark themes and four light ones", () => {
    expect(THEMES.filter(isDark)).toHaveLength(7);
    expect(THEMES).toHaveLength(11);
  });

  test("text stays readable at every contrast", () => {
    for (const theme of THEMES) {
      for (const amount of [0, 50, 100]) {
        const p = palette({ ...theme, contrast: amount });
        for (const ground of [p.app, p.surface, p.weekend, p.raised]) {
          expect(contrast(p.text, ground)).toBeGreaterThanOrEqual(7);
          expect(contrast(p.tertiary, ground)).toBeGreaterThanOrEqual(4.5);
          expect(contrast(p.accentText, ground)).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  test("event text reads on its fill, also when the event is over", () => {
    for (const theme of THEMES) {
      const p = palette(theme);
      for (const { color } of Object.values(CALENDARS)) {
        const now = eventTint(color, p);
        const past = eventTint(color, p, true);
        expect(contrast(now.text, now.fill)).toBeGreaterThanOrEqual(5.5);
        expect(contrast(past.text, past.fill)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
