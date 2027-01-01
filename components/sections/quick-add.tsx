"use client";

import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useOnScreen, useTypedLines } from "@/components/motion/hooks";
import { Reveal } from "@/components/motion/reveal";
import { Cell, Kbd, SectionHead } from "@/components/site/ui";
import { draftEvents, MONDAY, WEEK } from "@/components/takt/demo-week";
import { QuickAddCard } from "@/components/takt/quick-add-card";
import { WeekGrid } from "@/components/takt/week-grid";
import { clock, dayLabel, span, TODAY, weekStart } from "@/lib/days";
import { readLine, type Draft } from "@/lib/quick-add";
import { LINKS } from "@/lib/site";
import { CALENDARS, TAKT_DARK, themeVars } from "@/lib/theme";

const THEME = themeVars(TAKT_DARK);

const EXAMPLES = [
  "Lunch with Sam tomorrow at 12:30 for 1h at Café Nero /work !10m",
  "Gym every mon and wed 7am",
  "Dentist 4 jan 9:30 for 30m",
  "task Buy milk friday",
];

const HOUR = 48;

function TryIt() {
  const [line, setLine] = useState(EXAMPLES[0]);
  const [added, setAdded] = useState<Draft[]>([]);
  const [status, setStatus] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [cardHeight, setCardHeight] = useState(180);
  useEffect(() => {
    if (!card.current) return;
    const watch = new ResizeObserver(([entry]) =>
      setCardHeight(Math.round(entry.contentRect.height)),
    );
    watch.observe(card.current);
    return () => watch.disconnect();
  }, []);
  const draft = useMemo(() => readLine(line), [line]);

  const last = added.at(-1);
  // Once a line is entered, the grid stays where its event landed.
  const shown = draft.day === null && !line ? last : draft;
  const day = shown?.day ?? TODAY;
  const monday = weekStart(day);
  const start = shown?.start ?? 12 * 60;
  // The event sits just under the card, however tall the card is.
  const top = Math.min(start - ((cardHeight - 14) / HOUR) * 60, 15 * 60);

  const events = useMemo(
    () => [
      ...(monday === MONDAY ? WEEK : []),
      ...added.flatMap((d, i) => draftEvents(d, monday, `added-${i}`, "fresh")),
      ...draftEvents(draft, monday, "draft", "ghost"),
    ],
    [added, draft, monday],
  );

  const create = () => {
    if (!draft.title) return setStatus("Give it a name first.");
    if (draft.day === null) return setStatus("Say when: a day, a time, or both.");
    const when =
      draft.start === null
        ? dayLabel(draft.day)
        : `${dayLabel(draft.day)}, ${clock(draft.start)}`;
    setAdded([...added.slice(-7), draft]);
    setLine("");
    setStatus(
      draft.isTask
        ? `Added the task “${draft.title}” for ${when}.`
        : `Added “${draft.title}”, ${when}.`,
    );
  };

  return (
    <div className="flex h-full flex-col">
      <div className="relative h-[540px] overflow-hidden mask-b-from-85%" style={THEME}>
        <div className="takt absolute inset-0 bg-t-surface">
          <WeekGrid
            className="h-full"
            monday={monday}
            events={events}
            hour={HOUR}
            top={top}
            group="try"
            focusDay={day}
          />
        </div>
        <div
          ref={card}
          className="absolute inset-x-3 top-4 mx-auto max-w-[620px]"
          onClick={() => input.current?.focus()}
        >
          <QuickAddCard
            line={line}
            draft={draft}
            inputRef={input}
            input={{
              onChange: (text) => {
                setLine(text);
                setStatus("");
              },
              placeholder: "Coffee with Priya sat 3pm…",
            }}
            onCreate={create}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 px-6 pt-5 md:px-8">
        <span className="mr-1 text-[13px] text-faint">Try</span>
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => {
              setLine(example);
              setStatus("");
              input.current?.focus({ preventScroll: true });
            }}
            className="max-w-full truncate rounded-full border border-line px-3 py-1 text-[13px] text-muted transition-colors hover:border-white/20 hover:text-ink"
          >
            {example}
          </button>
        ))}
      </div>
      <p role="status" className="min-h-5 px-6 pt-3 text-[13px] text-accent-soft md:px-8">
        {status}
      </p>
    </div>
  );
}

const HABITS = [
  { typed: "gym", title: "Gym", time: "07:00", minutes: 60, calendar: "personal" },
  { typed: "stand", title: "Standup", time: "09:00", minutes: 15, calendar: "work" },
  { typed: "swim", title: "Swimming lesson", time: "17:30", minutes: 60, calendar: "family" },
] as const;
const TYPED = HABITS.map((habit) => habit.typed);

function Suggestions() {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>(0.6);
  const { index, line, phase } = useTypedLines(TYPED, onScreen);
  const habit = HABITS[index];
  const offered = line.length > 1;
  const taken = phase === "done";
  return (
    <div
      ref={ref}
      style={THEME}
      role="img"
      aria-label="Typing “gym” offers Gym at 07:00 for one hour in the Personal calendar. The Tab key takes it."
      className="grid h-full min-h-[300px] place-items-center px-6"
    >
      <div className="takt w-full max-w-[340px]">
        <div className="flex h-11 items-center rounded-[10px] border border-t-line bg-t-raised px-3.5 text-[15px] font-medium">
          {taken ? (
            <motion.span
              key={habit.title}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
            >
              {habit.title}{" "}
              <mark className="rounded-[3px] bg-t-accent-subtle px-0.5 text-t-accent-text">
                {habit.time}
              </mark>{" "}
              <mark className="rounded-[3px] bg-t-accent-subtle px-0.5 text-t-accent-text">
                for {span(habit.minutes)}
              </mark>
            </motion.span>
          ) : (
            line
          )}
          <span className="ml-px h-5 w-px animate-caret bg-t-text" />
        </div>
        <motion.div
          initial={false}
          animate={offered && !taken ? { opacity: 1, y: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className="mt-2 flex items-center gap-2.5 rounded-[10px] border border-t-line bg-t-raised px-3.5 py-2.5"
        >
          <span
            className="size-2.5 shrink-0 rounded-[3px]"
            style={{ background: `var(--t-${habit.calendar}-bar)` }}
          />
          <span className="truncate font-medium">{habit.title}</span>
          <span className="shrink-0 text-t-secondary">
            {habit.time} · {span(habit.minutes)} · {CALENDARS[habit.calendar].name}
          </span>
          <span
            className={`ml-auto transition-transform duration-150 ${phase === "pressed" ? "scale-90" : ""}`}
          >
            <Kbd>Tab</Kbd>
          </span>
        </motion.div>
      </div>
    </div>
  );
}

export function QuickAdd() {
  return (
    <section id="quick-add" className="pt-28 md:pt-32">
      <div className="frame">
        <Reveal>
          <SectionHead title="Type it the way you’d say it.">
            One line becomes an event.
          </SectionHead>
        </Reveal>
        <Reveal
          y={28}
          className="mt-12 grid border-y border-line md:mt-16 md:rounded-lg md:border-x lg:grid-cols-3"
        >
          <Cell
            className="lg:col-span-2 lg:border-r lg:border-line"
            name="Quick add"
            text="takt marks what it understood while you type and draws the event on the calendar. This one works: change the line and press Enter."
            href={LINKS.docs("using/quick-add")}
          >
            <TryIt />
          </Cell>
          <Cell
            className="border-t border-line lg:border-t-0"
            name="Suggestions"
            text="Type a few letters and take the time, length and calendar you used before. They come from your own past events, on your machine."
          >
            <Suggestions />
          </Cell>
        </Reveal>
      </div>
    </section>
  );
}
