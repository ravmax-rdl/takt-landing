"use client";

import { ChartColumn, Check, CircleStop, Play, Plus, Sparkles, Timer, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useOnScreen } from "@/components/motion/hooks";
import { Reveal } from "@/components/motion/reveal";
import { Cell, Kbd, SectionHead } from "@/components/site/ui";
import { tintVars } from "@/components/takt/week-grid";
import { clock, span, WEEKDAYS } from "@/lib/days";
import { LINKS } from "@/lib/site";
import { CALENDARS, TAKT_DARK, themeVars, type CalendarId } from "@/lib/theme";

const THEME = themeVars(TAKT_DARK);
const EASE = [0.22, 1, 0.36, 1] as const;

const STEPS = [
  { name: "Capture", key: "C", icon: Plus },
  { name: "Plan", key: "⇧P", icon: Sparkles },
  { name: "Track", key: "S", icon: Timer },
  { name: "Look back", key: "⇧I", icon: ChartColumn },
];

/** A stretch of the drawing that follows the scroll position. */
function Drawn({
  d,
  progress,
  range,
}: {
  d: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const pathLength = useTransform(progress, range, [0, 1]);
  const opacity = useTransform(progress, [range[0], range[0] + 0.02], [0, 1]);
  return (
    <motion.path
      d={d}
      fill="none"
      stroke="rgb(255 255 255 / 0.22)"
      vectorEffect="non-scaling-stroke"
      style={{ pathLength, opacity }}
    />
  );
}

function Flow() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.55"],
  });
  // Box centres in a drawing 1344 wide: boxes of 288 with gaps of 64.
  const x = (i: number) => 40 + i * 352;
  return (
    <div ref={ref} aria-hidden className="mt-12 md:mt-16">
      <ol className="grid grid-cols-2 gap-3 px-6 md:px-0 lg:grid-cols-4 lg:gap-16">
        {STEPS.map(({ name, key, icon: Icon }, i) => (
          <li
            key={name}
            className="relative flex h-16 items-center gap-2.5 rounded-lg border border-line px-4 text-[15px] font-[510] whitespace-nowrap text-soft md:gap-3 md:px-5"
          >
            <Icon className="size-4 text-muted" />
            {name}
            <span className="ml-auto">
              <Kbd>{key}</Kbd>
            </span>
            {i < 3 && (
              <svg
                viewBox="0 0 32 8"
                className="absolute top-1/2 left-full ml-4 hidden w-8 -translate-y-1/2 text-white/30 lg:block"
              >
                <path d="M0 4h26" stroke="currentColor" />
                <path d="M26 1.5 31 4l-5 2.5z" fill="currentColor" />
              </svg>
            )}
          </li>
        ))}
      </ol>
      {/* Everything comes back to the calendar below. */}
      <svg viewBox="0 0 1344 136" className="hidden h-[136px] w-full lg:block" preserveAspectRatio="none">
        <Drawn progress={scrollYProgress} range={[0.1, 0.5]} d={`M${x(0)} 14V126`} />
        {[1, 2, 3].map((i) => (
          <Drawn
            key={i}
            progress={scrollYProgress}
            range={[0.1 + i * 0.14, 0.5 + i * 0.16]}
            d={`M${x(i)} 14V58q0 14-14 14H${x(0) + 14}q-14 0-14 14V126`}
          />
        ))}
      </svg>
    </div>
  );
}

const HOUR = 42;
const FROM = 9 * 60 - 12;
const y = (minute: number) => ((minute - FROM) / 60) * HOUR;

function Hours({ until }: { until: number }) {
  return (
    <>
      {Array.from({ length: until - 8 }, (_, i) => (
        <div
          key={i}
          className="absolute inset-x-0 h-px bg-t-line-subtle"
          style={{ top: y((9 + i) * 60) }}
        >
          <span className="absolute right-full mr-2.5 -translate-y-1/2 text-[11px] text-t-tertiary">
            {clock((9 + i) * 60)}
          </span>
        </div>
      ))}
    </>
  );
}

function Block({
  start,
  minutes,
  title,
  calendar,
}: {
  start: number;
  minutes: number;
  title: string;
  calendar: CalendarId;
}) {
  const height = (minutes / 60) * HOUR - 2;
  return (
    <div
      style={{ ...tintVars(calendar), top: y(start) + 1, height: Math.max(height, 13) }}
      className="absolute inset-x-px overflow-hidden rounded-[5px] bg-(--fill) pl-[9px] text-(--ink)"
    >
      <span className="absolute inset-y-[2px] left-[2px] w-[3px] rounded-full bg-(--bar)" />
      <span
        className="block truncate text-[12px] font-medium"
        style={{ lineHeight: `${Math.min(Math.max(height, 13), 24)}px` }}
      >
        {title}
        <span className="font-normal">, {clock(start)}</span>
      </span>
    </div>
  );
}

const BUSY = [
  { start: 540, minutes: 15, title: "Standup" },
  { start: 660, minutes: 75, title: "Offsite prep" },
  { start: 945, minutes: 60, title: "Retro" },
];
// Into the gaps, five minutes clear of everything, as takt places them.
const PROPOSALS = [
  { start: 560, minutes: 30, title: "Reply to Priya" },
  { start: 595, minutes: 60, title: "Check the numbers" },
  { start: 740, minutes: 90, title: "Prepare the board pack" },
  { start: 835, minutes: 30, title: "Book the hotel" },
];

/** A task dropped on an hour: no length, and ticked off where it is. */
function TimedTask({ start, title }: { start: number; title: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      onClick={() => setDone(!done)}
      style={{ top: y(start) + 1 }}
      className="absolute inset-x-px flex h-[19px] items-center gap-1.5 rounded-[5px] border border-t-line-strong bg-t-surface px-[5px] text-left text-[12px] font-medium transition-colors after:absolute after:-inset-y-1 after:inset-x-0 hover:border-t-accent"
    >
      <span
        className={`grid size-3 shrink-0 place-items-center rounded-full border ${
          done ? "border-t-accent bg-t-accent text-t-on-accent" : "border-t-tertiary"
        }`}
      >
        {done && <Check className="size-2" strokeWidth={4} aria-hidden />}
      </span>
      <span className={`truncate ${done ? "text-t-tertiary line-through" : ""}`}>
        {title}, {clock(start)}
      </span>
    </button>
  );
}

function PlanFigure() {
  const [left, setLeft] = useState(PROPOSALS);
  const [added, setAdded] = useState(false);
  const total = left.reduce((sum, task) => sum + task.minutes, 0);
  return (
    <div style={THEME} className="takt relative h-[480px] px-6 pt-6 md:px-8">
      <p className="pl-11 text-[13px] text-t-secondary">
        Fri <span className="font-semibold text-t-text">25</span>
      </p>
      <div className="absolute inset-x-6 top-14 bottom-0 ml-11 border-l border-t-line-subtle md:inset-x-8">
        <Hours until={18} />
        {BUSY.map((event) => (
          <Block key={event.title} {...event} calendar="work" />
        ))}
        <TimedTask start={900} title="Call the dentist" />
        <AnimatePresence>
          {left.map((task, i) => (
            <motion.div
              key={task.title}
              data-reveal
              initial={{ opacity: 0, x: 32 }}
              whileInView={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: 0.55, ease: EASE, delay: 0.25 + 0.16 * Math.sqrt(i) * 1.4 }}
              style={{ top: y(task.start) + 1, height: (task.minutes / 60) * HOUR - 2 }}
              className={`absolute inset-x-px flex items-start justify-between rounded-[5px] pr-1 pl-[9px] text-[12px] font-medium transition-[background-color,border-color] duration-300 ${
                added
                  ? "border border-transparent bg-(--t-personal-fill) text-(--t-personal-text)"
                  : "border border-dashed border-t-accent bg-t-accent-subtle text-t-accent-text"
              }`}
            >
              <span className="min-w-0 truncate leading-[18px]">
                {task.title}
                <span className="font-normal">, {span(task.minutes)}</span>
              </span>
              {!added && (
                <button
                  type="button"
                  aria-label={`Leave “${task.title}” out of the plan`}
                  onClick={() => setLeft(left.filter((t) => t !== task))}
                  className="relative grid size-[18px] shrink-0 place-items-center rounded-full after:absolute after:-inset-2 hover:bg-t-selected"
                >
                  <X className="size-3" aria-hidden />
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="takt-glass absolute inset-x-4 bottom-0 flex h-12 items-center gap-3 rounded-full pr-2.5 pl-5 text-[12px] md:inset-x-6">
        <span className="mr-auto truncate" role="status">
          {added
            ? "In your calendar"
            : left.length
              ? `${left.length} ${left.length === 1 ? "task" : "tasks"} · ${span(total)}`
              : "Nothing left to plan"}
        </span>
        <button
          type="button"
          onClick={() => {
            if (added || !left.length) setLeft(PROPOSALS);
            setAdded(!added && left.length > 0);
          }}
          className={`rounded-full px-3 text-[12px] leading-7 font-medium transition-transform active:scale-95 ${
            added || !left.length
              ? "bg-t-selected text-t-text"
              : "bg-t-accent text-t-on-accent"
          }`}
        >
          {added
            ? "Undo"
            : left.length
              ? `Add ${left.length} ${left.length === 1 ? "event" : "events"}`
              : "Again"}
        </button>
      </div>
    </div>
  );
}

const PLANNED = [
  { start: 540, minutes: 15, title: "Standup" },
  { start: 630, minutes: 60, title: "Design crit" },
  { start: 810, minutes: 60, title: "Quarterly report" },
  { start: 900, minutes: 45, title: "Call" },
];
const TRACKED = [
  { start: 540, minutes: 22, title: "Standup" },
  { start: 575, minutes: 50, title: "Email" },
  { start: 632, minutes: 78, title: "Design crit" },
  { start: 778, minutes: 107, title: "Quarterly report" },
  { start: 900, minutes: 52, title: "Call" },
];

function TrackFigure() {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>(0.4);
  const [running, setRunning] = useState(true);
  const [seconds, setSeconds] = useState(42 * 60 + 5);
  useEffect(() => {
    if (!running || !onScreen) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [running, onScreen]);
  const two = (n: number) => String(n).padStart(2, "0");
  return (
    <div ref={ref} style={THEME} className="takt relative h-[480px] px-6 pt-6 md:px-8">
      <div className="grid grid-cols-2 pl-11 text-[12px] text-t-secondary">
        <span>Plan</span>
        <span className="pl-1">Tracked</span>
      </div>
      <div className="absolute inset-x-6 top-14 bottom-0 ml-11 md:inset-x-8">
        <Hours until={18} />
        <div className="absolute inset-y-0 left-0 w-1/2 border-l border-t-line-subtle pr-1 opacity-80">
          <div className="relative h-full">
            {PLANNED.map((event) => (
              <Block key={event.title} {...event} calendar="work" />
            ))}
          </div>
        </div>
        {/* A block clipped to nothing is never "in view", so the lane watches. */}
        <motion.div
          initial="before"
          whileInView="after"
          viewport={{ once: true, amount: 0.4 }}
          className="absolute inset-y-0 right-0 w-1/2 border-l border-t-line-subtle"
        >
          {TRACKED.map(({ start, minutes, title }, i) => (
            <motion.div
              key={title}
              data-reveal
              // Time fills up from the top, as it passes.
              variants={{
                before: { clipPath: "inset(0 0 100% 0)" },
                after: {
                  clipPath: "inset(0 0 0% 0)",
                  transition: { duration: 0.3 + minutes / 200, ease: EASE, delay: 0.2 + i * 0.17 },
                },
              }}
              style={{ top: y(start) + 1, height: (minutes / 60) * HOUR - 2 }}
              className="absolute inset-x-1 overflow-hidden rounded-[5px] bg-(--t-work-bar) px-2 text-[12px] leading-[17px] font-medium text-[#1b1b1d]"
            >
              <span className="block truncate">{title}</span>
              {minutes > 40 && (
                <span className="block text-[11px] leading-[13px] font-normal">{span(minutes)}</span>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>
      <div className="takt-glass absolute inset-x-4 bottom-0 flex h-12 items-center gap-2.5 rounded-full pr-2.5 pl-5 text-[12px] font-medium md:inset-x-6">
        <span
          className={`size-2 shrink-0 rounded-full bg-(--t-work-bar) ${running ? "animate-pulse" : "opacity-40"}`}
        />
        <span className="truncate">Quarterly report</span>
        <span className="ml-auto font-mono text-[12px] text-t-secondary">
          {Math.floor(seconds / 3600)}:{two(Math.floor(seconds / 60) % 60)}:{two(seconds % 60)}
        </span>
        <button
          type="button"
          aria-label={running ? "Stop the timer" : "Start the timer"}
          onClick={() => setRunning(!running)}
          className="grid size-7 place-items-center rounded-full bg-t-selected"
        >
          {running ? <CircleStop className="size-4" /> : <Play className="size-3.5" />}
        </button>
      </div>
    </div>
  );
}

const HOURS: Record<"work" | "family" | "personal", number[]> = {
  work: [5.5, 4, 6.5, 5.25, 4.25, 1, 1],
  family: [0, 0, 1, 1.5, 0, 4, 3],
  personal: [1, 1, 0.5, 0, 2, 3.25, 1.5],
};
const GROUPS = ["personal", "family", "work"] as const;
const dayTotal = (day: number) => GROUPS.reduce((sum, id) => sum + HOURS[id][day], 0);
const WEEK_TOTAL = [0, 1, 2, 3, 4, 5, 6].reduce((sum, day) => sum + dayTotal(day), 0);
const total = (id: (typeof GROUPS)[number]) => HOURS[id].reduce((a, b) => a + b, 0);

/** Busy hours of a made-up year: quiet weekends, August off. */
const YEAR = Array.from({ length: 52 * 7 }, (_, i) => {
  const week = Math.floor(i / 7);
  const wave = Math.sin(i * 12.9898) * 43758.5453;
  const noise = wave - Math.floor(wave);
  const off = week > 31 && week < 34;
  const level = i % 7 > 4 ? noise * 0.4 : 0.3 + noise * 0.7;
  return off ? 0.06 : 0.1 + level * 0.9;
});

function InsightsFigure() {
  const [day, setDay] = useState<number | null>(null);
  const hours = day === null ? WEEK_TOTAL : dayTotal(day);
  return (
    <div style={THEME} className="takt h-[480px] px-6 pt-6 md:px-8">
      <p className="text-[12px] text-t-secondary">
        {day === null ? "21 – 27 December" : `${WEEKDAYS[day]} ${21 + day} December`}
      </p>
      <p className="mt-0.5 text-[24px] leading-8 font-semibold tracking-[-0.02em]">
        {span(Math.round(hours * 60))}
      </p>
      <div className="mt-4 flex h-[136px] gap-2" onPointerLeave={() => setDay(null)}>
        {WEEKDAYS.map((name, i) => (
          <div
            key={name}
            onPointerEnter={() => setDay(i)}
            className={`flex flex-1 flex-col rounded-md px-1.5 pt-1 transition-colors ${day === i ? "bg-t-selected" : ""}`}
          >
            <motion.div
              data-reveal
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.06 * i }}
              className="flex min-h-0 flex-1 origin-bottom flex-col justify-end overflow-hidden"
            >
              {GROUPS.toReversed().map((id) => (
                <div
                  key={id}
                  className="first:rounded-t-[2px]"
                  style={{ height: `${HOURS[id][i] * 11}%`, background: `var(--t-${id}-bar)` }}
                />
              ))}
            </motion.div>
            <span className="py-1 text-center text-[11px] text-t-secondary">{name}</span>
          </div>
        ))}
      </div>
      <dl className="mt-5 space-y-2.5">
        {GROUPS.toReversed().map((id) => (
          <div key={id} className="flex items-center gap-2.5">
            <dt className="flex w-24 items-center gap-2.5">
              <span className="size-2.5 rounded-[3px]" style={{ background: `var(--t-${id}-bar)` }} />
              {CALENDARS[id].name}
            </dt>
            <dd className="flex flex-1 items-center gap-3">
              <span className="h-[3px] flex-1 rounded-full bg-t-selected">
                <motion.span
                  data-reveal
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
                  className="block h-full origin-left rounded-full"
                  style={{
                    width: `${(total(id) / WEEK_TOTAL) * 100}%`,
                    background: `var(--t-${id}-bar)`,
                  }}
                />
              </span>
              <span className="w-16 text-right whitespace-nowrap">{span(Math.round(total(id) * 60))}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-7 text-[12px] text-t-secondary">
        Busy hours <span className="font-semibold text-t-text">2026</span>
      </p>
      <motion.svg
        viewBox="0 0 520 70"
        className="mt-2.5 w-full"
        aria-hidden
        data-reveal
        initial={{ clipPath: "inset(0 100% 0 0)" }}
        whileInView={{ clipPath: "inset(0 0% 0 0)" }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: [0.4, 0, 0.2, 1], delay: 0.2 }}
      >
        {YEAR.map((level, i) => (
          <rect
            key={i}
            x={Math.floor(i / 7) * 10}
            y={(i % 7) * 10}
            width="8"
            height="8"
            rx="2"
            fill="var(--t-accent)"
            opacity={level.toFixed(2)}
          />
        ))}
      </motion.svg>
    </div>
  );
}

export function Planning() {
  return (
    <section id="planning" className="pt-28 md:pt-40">
      <div className="frame">
        <Reveal>
          <SectionHead title="Plan the day and track it.">
            Then see where the week went.
          </SectionHead>
        </Reveal>
        <Flow />
        <Reveal
          y={28}
          className="mt-8 grid border-y border-line md:rounded-lg md:border-x lg:mt-0 lg:grid-cols-3"
        >
          <Cell
            name="Plan my day"
            text="takt puts your open tasks into the gaps. Drag one to an hour yourself and it stays a task."
            href={LINKS.docs("planning/planning")}
          >
            <PlanFigure />
          </Cell>
          <Cell
            className="border-t border-line lg:border-t-0 lg:border-l"
            name="Time tracking"
            text="S starts a timer on an event or a task. Y puts the plan beside what happened."
            href={LINKS.docs("planning/time")}
          >
            <TrackFigure />
          </Cell>
          <Cell
            className="border-t border-line lg:border-t-0 lg:border-l"
            name="Insights"
            text="Hours by day and calendar, meetings against focus, and a year of busy days."
            href={LINKS.docs("planning/insights")}
          >
            <InsightsFigure />
          </Cell>
        </Reveal>
      </div>
    </section>
  );
}
