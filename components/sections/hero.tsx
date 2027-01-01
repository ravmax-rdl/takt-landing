"use client";

import { ArrowRight, Pause, Play } from "lucide-react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { useOnScreen, useTypedLines } from "@/components/motion/hooks";
import { ButtonLink } from "@/components/site/ui";
import { draftEvents, MONDAY, WEEK } from "@/components/takt/demo-week";
import { QuickAddCard } from "@/components/takt/quick-add-card";
import { WeekGrid } from "@/components/takt/week-grid";
import { TaktWindow } from "@/components/takt/window";
import { readLine } from "@/lib/quick-add";
import { LINKS } from "@/lib/site";
import { TAKT_DARK, themeVars } from "@/lib/theme";

const LINES = [
  "Coffee with Priya tomorrow 1pm for 45m at Blue Bottle",
  "Focus every weekday 14:15 for 1h15 /work",
  "Climbing sat 3pm for 2h !30m",
];

const THEME = themeVars(TAKT_DARK);

export function Hero() {
  const [paused, setPaused] = useState(false);
  const [ref, onScreen] = useOnScreen<HTMLDivElement>(0.2);
  const { index, line, phase } = useTypedLines(LINES, onScreen && !paused);
  const draft = useMemo(() => readLine(line), [line]);
  const done = phase === "done";

  const events = useMemo(() => {
    const earlier = LINES.slice(0, index).flatMap((text, i) =>
      draftEvents(readLine(text), MONDAY, `line-${i}`, "fresh"),
    );
    return [
      ...WEEK,
      ...earlier,
      ...draftEvents(draft, MONDAY, `line-${index}`, done ? "fresh" : "ghost"),
    ];
  }, [draft, done, index]);

  // The windows stacked behind fan out as the page starts to move.
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end start"],
  });
  const near = useTransform(scrollYProgress, [0, 0.5], [-8, -26]);
  const far = useTransform(scrollYProgress, [0, 0.5], [-15, -50]);

  return (
    <section ref={section} id="top" className="overflow-hidden">
      <div className="frame px-6 pt-20 md:px-[30px] md:pt-28">
        <h1 className="hero-title animate-rise">
          Google Calendar,
          <br />
          run from the keyboard
        </h1>
        <p className="mt-5 max-w-[37rem] animate-rise text-[17px] leading-7 text-pretty text-muted [--rise:12px] [animation-delay:80ms]">
          takt is a desktop app for Google Calendar and Google Tasks, written in
          Rust. All your accounts sit in one window, and every action has a key.
        </p>
        <div className="mt-8 flex animate-rise flex-wrap items-center gap-3 [--rise:8px] [animation-delay:140ms]">
          <ButtonLink href="#download">Download</ButtonLink>
          <ButtonLink tone="dark" href={LINKS.docs()}>
            Read the docs
          </ButtonLink>
          <button
            type="button"
            aria-label={paused ? "Play the demo" : "Pause the demo"}
            onClick={() => setPaused(!paused)}
            className="ml-auto grid size-10 place-items-center rounded-full text-faint transition-colors hover:text-ink motion-reduce:hidden"
          >
            {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
          <a
            href="#quick-add"
            className="group hidden items-center gap-2 rounded-full border border-line py-1 pr-3 pl-1 text-[14px] text-muted transition-colors hover:text-ink md:flex"
          >
            <span className="rounded-full bg-white/5 px-2.5 py-1 text-[13px] font-[510] text-ink">
              Try it
            </span>
            Quick add
            <ArrowRight className="size-3.5" aria-hidden />
          </a>
        </div>
      </div>

      <div className="mx-auto mt-14 w-full max-w-[1376px] animate-rise px-3 [--rise:40px] [animation-delay:200ms] md:mt-16 md:px-7">
        <div ref={ref} className="relative" style={THEME}>
          <motion.div
            style={{ y: far }}
            className="absolute inset-x-10 top-0 h-24 rounded-[18px] border border-white/[0.04] md:inset-x-12"
          />
          <motion.div
            style={{ y: near }}
            className="absolute inset-x-5 top-0 h-24 rounded-[18px] border border-white/[0.07] bg-page md:inset-x-6"
          />
          <div
            role="img"
            aria-label="takt's week view. The line “Coffee with Priya tomorrow 1pm for 45m at Blue Bottle” is typed into quick add, and the event appears on Friday at 13:00."
            className="relative h-[620px] mask-b-from-70% md:h-[700px]"
          >
            <div className="h-full overflow-hidden rounded-[18px] border border-white/10">
              <TaktWindow
                monday={MONDAY}
                pill={
                  <span className="ml-2 flex items-center gap-2 rounded-full bg-t-selected px-3 text-[12px] leading-[26px] font-medium">
                    <span className="size-2 rounded-full bg-(--t-work-bar)" />
                    Team sync in 50m
                  </span>
                }
              >
                <WeekGrid
                  className="flex-1"
                  monday={MONDAY}
                  events={events}
                  hour={48}
                  top={8 * 60 + 40}
                  group="hero"
                  focusDay={MONDAY + 4}
                />
              </TaktWindow>
            </div>
            <AnimatePresence>
              {!done && (
                <motion.div
                  key="card"
                  initial={{ opacity: 0, scale: 0.97, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.16 } }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-x-4 top-[58px] mx-auto max-w-[640px] origin-top lg:left-[250px]"
                >
                  <QuickAddCard line={line} draft={draft} pressed={phase === "pressed"} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
