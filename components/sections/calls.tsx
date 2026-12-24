"use client";

import { Check, Copy, Video } from "lucide-react";
import { motion } from "motion/react";
import { Fragment, useEffect, useId, useState } from "react";
import { useOnScreen, useStill } from "@/components/motion/hooks";
import { Reveal } from "@/components/motion/reveal";
import { Cell, Kbd, SectionHead } from "@/components/site/ui";
import { clock } from "@/lib/days";
import { LINKS } from "@/lib/site";
import { TAKT_DARK, themeVars } from "@/lib/theme";

const THEME = themeVars(TAKT_DARK);

const LEFT = [
  { time: "13:30", title: "Team sync", calendar: "work", call: "Zoom", gap: "2h free" },
  { time: "16:00", title: "Demo", calendar: "work", call: "Google Meet", gap: "1h 15m free" },
  { time: "18:00", title: "School play", calendar: "family", call: null, gap: null },
];

function Glance() {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>(0.6);
  const still = useStill();
  const id = useId();
  const [row, setRow] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!onScreen || held || still) return;
    const timer = setInterval(() => setRow((r) => (r + 1) % LEFT.length), 1800);
    return () => clearInterval(timer);
  }, [onScreen, held, still]);
  return (
    <div
      ref={ref}
      style={THEME}
      className="takt grid h-[420px] place-items-center px-5"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      <div className="w-full max-w-[400px]">
        <div className="mx-auto mb-2.5 flex w-fit items-center gap-2 rounded-full bg-t-selected px-3 text-[12px] leading-[26px] font-medium">
          <span className="size-2 rounded-full bg-(--t-work-bar)" />
          Team sync in 8m
          <span className="-mr-2 ml-1 rounded-full bg-t-accent px-2.5 leading-5 text-t-on-accent">
            Join
          </span>
        </div>
        <div className="takt-glass rounded-xl p-2">
          <p className="px-3 pt-1.5 pb-2.5 text-[12px] text-t-secondary">
            3 events left, 2h 45m. Free from 19:30.
          </p>
          {LEFT.map(({ time, title, calendar, call, gap }, i) => (
            <Fragment key={title}>
              <div
                onPointerEnter={() => setRow(i)}
                className="relative flex h-10 items-center gap-3 rounded-lg px-3 font-medium"
              >
                {row === i && (
                  <motion.span
                    layoutId={`${id}-row`}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 rounded-lg bg-t-selected"
                  />
                )}
                <span className="relative w-9 text-[12px] font-normal text-t-secondary">{time}</span>
                <span
                  className="relative size-2 rounded-full"
                  style={{ background: `var(--t-${calendar}-bar)` }}
                />
                <span className="relative">{title}</span>
                {call && (
                  <span className="relative ml-auto flex items-center gap-2 text-[12px] font-normal text-t-secondary">
                    <Video className="size-3.5" aria-hidden />
                    {call}
                    {row === i && <Kbd>O</Kbd>}
                  </span>
                )}
              </div>
              {gap && <p className="pl-[60px] text-[11px] leading-6 text-t-tertiary">{gap}</p>}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

const SLOTS = [
  { day: "Mon 28 Dec", slots: [[540, 720], [840, 960]] },
  { day: "Tue 29 Dec", slots: [[600, 690], [780, 1050]] },
  { day: "Wed 30 Dec", slots: [[540, 600], [900, 1020]] },
];

const FROM = 540;
const TO = 1050;

function FreeTime() {
  const [off, setOff] = useState<string[]>(["2-0"]);
  const [copied, setCopied] = useState(false);
  const text = [
    ...SLOTS.map(({ day, slots }, d) => {
      const taken = slots.filter((_, s) => !off.includes(`${d}-${s}`));
      return taken.length
        ? `${day}  ${taken.map(([a, b]) => `${clock(a)}–${clock(b)}`).join(", ")}`
        : null;
    }).filter(Boolean),
    "(times in GMT)",
  ].join("\n");
  const none = off.length === 6;

  return (
    <div style={THEME} className="takt flex h-[460px] flex-col sm:h-[420px] justify-center gap-4 px-6 md:px-8">
      <div className="grid grid-cols-3 gap-2">
        {SLOTS.map(({ day, slots }, d) => (
          <div key={day}>
            <p className="pb-2 text-center text-[12px] text-t-secondary">{day}</p>
            <div className="relative h-[176px] rounded-lg bg-t-surface">
              {slots.map(([a, b], s) => {
                const key = `${d}-${s}`;
                const on = !off.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={on}
                    aria-label={`${day}, ${clock(a)} to ${clock(b)}`}
                    onClick={() => {
                      setOff(on ? [...off, key] : off.filter((k) => k !== key));
                      setCopied(false);
                    }}
                    style={{
                      top: `${((a - FROM) / (TO - FROM)) * 100}%`,
                      height: `${((b - a) / (TO - FROM)) * 100}%`,
                    }}
                    className={`absolute inset-x-1 rounded-[5px] border text-[11px] font-medium transition-[background-color,color,border-color,scale] duration-200 active:scale-[0.97] ${
                      on
                        ? "border-(--t-family-bar)/60 bg-(--t-family-fill) text-(--t-family-text)"
                        : "border-dashed border-t-line-strong text-t-tertiary hover:text-t-text"
                    }`}
                  >
                    {clock(a)}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="takt-glass flex min-h-[116px] flex-col items-start gap-3 rounded-xl p-4 sm:flex-row">
        <pre className="w-full min-w-0 flex-1 overflow-x-auto font-mono text-[11px] leading-5 text-t-secondary sm:text-[12px]">
          {none ? "Pick a free slot above" : text}
        </pre>
        <button
          type="button"
          disabled={none}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-t-accent px-3 text-[12px] leading-7 font-medium text-t-on-accent transition-transform active:scale-95 disabled:opacity-40"
        >
          {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
    </div>
  );
}

export function Calls() {
  return (
    <section id="calls" className="pt-32 md:pt-40">
      <div className="frame">
        <Reveal>
          <SectionHead title="Be on time without watching the clock.">
            The next call is one key away.
          </SectionHead>
        </Reveal>
        <Reveal
          y={28}
          className="mt-12 grid border-y border-line md:mt-16 md:rounded-lg md:border-x lg:grid-cols-2"
        >
          <Cell
            name="Next up"
            text="The title bar counts down to what comes next and shows Join ten minutes before. O joins it from any view."
            href={LINKS.docs("next-up-and-joining-calls")}
          >
            <Glance />
          </Cell>
          <Cell
            className="border-t border-line lg:border-t-0 lg:border-l"
            name="Share free time"
            text="Press F, pick the slots you want to offer, and paste them into any message. A second time zone is optional."
            href={LINKS.docs("planning-and-free-time")}
          >
            <FreeTime />
          </Cell>
        </Reveal>
      </div>
    </section>
  );
}
