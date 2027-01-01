"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { MONDAY, WEEK } from "@/components/takt/demo-week";
import { WeekGrid } from "@/components/takt/week-grid";
import { TaktWindow } from "@/components/takt/window";
import { ArrowLink } from "@/components/site/ui";
import { hex, parseHex } from "@/lib/color";
import { LINKS } from "@/lib/site";
import { themeVars, THEMES } from "@/lib/theme";

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (color: number) => void;
}) {
  return (
    <label className="flex h-11 items-center gap-3 text-[13px] text-t-secondary">
      <span className="w-16">{label}</span>
      <span className="relative flex flex-1 items-center gap-2.5 rounded-[7px] border border-t-line bg-t-control px-2.5 leading-8 font-medium text-t-text has-focus-visible:outline-2 has-focus-visible:outline-t-accent">
        <span
          className="size-4 rounded-[4px] ring-1 ring-t-line-strong"
          style={{ background: hex(value) }}
        />
        <span className="font-mono text-[12px]">{hex(value)}</span>
        <input
          type="color"
          value={hex(value)}
          onChange={(e) => {
            const color = parseHex(e.target.value);
            if (color !== null) onChange(color);
          }}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
      </span>
    </label>
  );
}

export function Themes() {
  const [spec, setSpec] = useState(THEMES[2]);
  // Dragging in the colour picker fires faster than a theme can be worked out.
  const settled = useDeferredValue(spec);
  const vars = useMemo(() => themeVars(settled), [settled]);
  const own = !THEMES.includes(spec);

  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.15"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [0.93, 1]);

  return (
    <section ref={ref} id="themes" className="px-2 pt-32 md:px-4 md:pt-40">
      <motion.div
        style={{ ...vars, scale }}
        className="theme-fade mx-auto max-w-[1408px] overflow-hidden rounded-3xl bg-t-app text-t-text ring-1 ring-white/10"
      >
        <div className="grid gap-x-16 gap-y-10 px-6 pt-14 md:px-14 md:pt-20 lg:grid-cols-[1fr_360px]">
          <div>
            <h2 className="big-title max-w-[11em]">Three choices make a theme.</h2>
            <p className="mt-6 max-w-[34rem] text-[17px] leading-7 text-pretty text-t-secondary">
              Pick a base, an accent and a contrast. takt works out every other
              colour from them and keeps the text readable. Eleven themes come
              built in, and yours is a few lines you can share.
            </p>
            <ArrowLink href={LINKS.docs("appearance")} className="mt-5 w-fit">
              Appearance
            </ArrowLink>
            <div role="group" aria-label="Built-in themes" className="mt-8 flex flex-wrap gap-2">
              {THEMES.map((theme) => {
                const on = spec === theme;
                return (
                  <button
                    key={theme.name}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSpec(theme)}
                    className={`flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-[13px] font-medium transition-[background-color,scale] duration-150 active:scale-[0.97] ${
                      on
                        ? "border-t-line-strong bg-t-selected"
                        : "border-t-line text-t-secondary hover:bg-t-hover"
                    }`}
                  >
                    <span
                      className="grid size-6 place-items-center rounded-full ring-1 ring-t-line-strong"
                      style={{ background: hex(theme.base) }}
                    >
                      <span
                        className="size-2.5 rounded-full"
                        style={{ background: hex(theme.accent) }}
                      />
                    </span>
                    {theme.name}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="self-end">
            <p className="mb-2 text-[13px] font-medium" aria-live="polite">
              {own ? "Your own" : spec.name}
            </p>
            <ColorField
              label="Base"
              value={spec.base}
              onChange={(base) => setSpec({ ...spec, name: "Your own", base })}
            />
            <ColorField
              label="Accent"
              value={spec.accent}
              onChange={(accent) => setSpec({ ...spec, name: "Your own", accent })}
            />
            <label className="flex h-11 items-center gap-3 text-[13px] text-t-secondary">
              <span className="w-16">Contrast</span>
              <input
                type="range"
                min={0}
                max={100}
                value={spec.contrast}
                onChange={(e) =>
                  setSpec({ ...spec, name: "Your own", contrast: Number(e.target.value) })
                }
                className="h-1 min-w-0 flex-1 cursor-pointer accent-t-accent"
              />
              <span className="w-7 text-right font-mono text-[12px] text-t-text">
                {spec.contrast}
              </span>
            </label>
          </div>
        </div>
        <div
          role="img"
          aria-label={`takt's week view in the theme ${own ? "you made" : spec.name}`}
          className="mt-12 px-3 md:mt-16 md:px-14"
        >
          <div className="h-[430px] overflow-hidden rounded-t-[18px] border border-b-0 border-t-line shadow-[0_-20px_80px_-20px_rgb(0_0_0/0.18)] md:h-[590px]">
            <TaktWindow monday={MONDAY}>
              <WeekGrid
                className="flex-1"
                monday={MONDAY}
                events={WEEK}
                hour={48}
                top={8 * 60 + 40}
                group="themes"
              />
            </TaktWindow>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
